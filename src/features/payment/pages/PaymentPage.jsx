import PageLayout from "@/layouts/PageLayout";
import OrderInfo from "../components/OrderInfo";
import FormCustomerInformation from "../components/FormCustomerInformation";
import PaymentMethod from "../components/PaymentMethod";
import PaymentFooter from "../components/PaymentFooter";
import PaymentStatusState from "../components/PaymentStatusState";
import { useRestaurant } from "../../restaurant/hooks/useRestaurant";
import { calculateOrderTotal } from "../../../utils/calculateOrderTotal";
import {
  useCartItems,
  useCartTotalPrice,
  useRemoveItems,
  useSetCartNotice,
} from "../../cart/hooks/useCart";

import { FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { paymentSchema } from "../schemas/paymentSchema";
import { useCurrentTable } from "../../table/hooks/useCurrentTable";
import { useCreateOrder } from "../../order/hooks/useCreateOrder";
import {
  useClearOrder,
  useOrder,
  useSetOrder,
} from "../../order/hooks/useOrder";

import CreateOrderLoading from "../components/CreateOrderLoading";
import PaymentCashierDialog from "../components/PaymentCashierDialog";
import { useCancelOrder } from "../../order/hooks/useCancelOrder";
import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useNavigate } from "react-router";
import { pusher } from "../../../lib/pusher";
import { getOrderByNumber } from "../../order/services/order.service";

import { useCreatePayment } from "../hooks/useCreatePayment";
import { loadMidtransSnap } from "@/lib/midtrans";
import { getTableToken } from "@/lib/table-token";
import { isRestaurantInactiveError } from "@/lib/api-error";

const FINAL_STATUSES = ["paid", "cancelled", "expired"];

const serverFieldMap = {
  customer_name: "fullName",
  customer_email: "email",
  customer_phone: "phone",
  payment_method: "paymentMethod",
};

const PaymentPage = () => {
  const navigate = useNavigate();
  const [staleOrderNumber, setStaleOrderNumber] = useState(null);
  const [orderError, setOrderError] = useState(null);

  const { data: restaurant, isLoading: loadingCalculateOrder } =
    useRestaurant();

  const totalPrice = useCartTotalPrice();
  const table = useCurrentTable();
  const items = useCartItems();
  const removeItems = useRemoveItems();
  const setCartNotice = useSetCartNotice();

  const setOrder = useSetOrder();
  const order = useOrder();
  const clearOrder = useClearOrder();

  const calculatedTotals = calculateOrderTotal(
    totalPrice,
    restaurant?.service_charge,
    restaurant?.tax_percentage,
  );

  const { subtotal, total, service, tax } =
    order?.subtotal != null
      ? {
          subtotal: order.subtotal,
          service: order.service,
          tax: order.tax,
          total: order.total,
        }
      : calculatedTotals;

  const { mutateAsync: createPayment } = useCreatePayment();

  const { mutateAsync: createOrder, isPending: isPendingCreateOrder } =
    useCreateOrder();
  const { mutateAsync: cancelOrder, isPending: isPendingCancelOrder } =
    useCancelOrder();

  const methods = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      paymentMethod: "online",
    },
  });

  const paymentMethod = useWatch({
    control: methods.control,
    name: "paymentMethod",
    defaultValue: "online",
  });

  useEffect(() => {
    const orderNumber = order?.order_number;

    if (!orderNumber) return;

    let timeoutId = null;
    let stopped = false;
    let cleaned = false;
    const channelName = `order.${orderNumber}`;
    const channel = pusher.subscribe(channelName);

    const cleanup = () => {
      if (cleaned) return;

      cleaned = true;
      stopped = true;

      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      channel.unbind("order-paid", handleOrderPaid);
      pusher.unsubscribe(channelName);
    };

    const stopOrder = () => {
      cleanup();
      clearOrder();
    };

    const goToStatus = () => {
      stopOrder();
      navigate(`/payment/status?orderNumber=${orderNumber}`, {
        replace: true,
      });
    };

    function handleOrderPaid(payload) {
      if (stopped) return;
      if (payload?.order_number && payload.order_number !== orderNumber) return;

      goToStatus();
    }

    channel.bind("order-paid", handleOrderPaid);

    const pollOrder = async () => {
      if (stopped) return;

      try {
        const response = await getOrderByNumber(orderNumber);

        if (stopped) return;

        const currentOrder = response?.data;
        const statuses = [
          currentOrder?.status,
          currentOrder?.payment_status,
        ]
          .filter(Boolean)
          .map((status) => status.toLowerCase());

        if (statuses.some((status) => FINAL_STATUSES.includes(status))) {
          goToStatus();
          return;
        }
      } catch (error) {
        if (stopped) return;

        if (error?.status === 404) {
          stopOrder();
          setStaleOrderNumber(orderNumber);
          return;
        }

        if (isRestaurantInactiveError(error)) {
          stopOrder();
          return;
        }
      }

      if (!stopped) {
        timeoutId = setTimeout(pollOrder, 15000);
      }
    };

    timeoutId = setTimeout(pollOrder, 15000);

    return cleanup;
  }, [order?.order_number, clearOrder, navigate]);

  const onSubmit = async (data) => {
    setOrderError(null);

    try {
      const email = data.email?.trim();

      const payload = {
        table_id: table.id,
        customer_name: data.fullName,
        customer_phone: data.phone,
        ...(email ? { customer_email: email } : {}),
        payment_method: paymentMethod,
        items: items.map((item) => ({
          menu_id: item.id,
          quantity: item.quantity,
          note: item.note,
        })),
      };

      const response = await createOrder(payload);

      const createdOrder = response.data;

      if (paymentMethod === "online") {
        const paymentResponse = await createPayment(createdOrder.order_number);

        const snapToken = paymentResponse.data.snap_token;

        const snap = await loadMidtransSnap();

        snap.pay(snapToken, {
          onSuccess: () => {
            clearOrder();
            navigate(
              `/payment/status?orderNumber=${createdOrder.order_number}`,
              {
                replace: true,
              },
            );
          },
        });
      }

      if (paymentMethod === "cash") {
        setOrder({
          ...createdOrder,
          token: getTableToken(),
        });
      }
    } catch (error) {
      if (error?.status !== 422) return;

      if (error.errors) {
        Object.entries(error.errors).forEach(([field, messages]) => {
          const formField = serverFieldMap[field];

          if (!formField) return;

          const message = Array.isArray(messages) ? messages[0] : messages;

          if (message) {
            methods.setError(formField, {
              type: "server",
              message,
            });
          }
        });
      }

      const validationMessages = Object.values(error.errors ?? {})
        .flatMap((messages) =>
          Array.isArray(messages) ? messages : [messages],
        )
        .filter(Boolean);
      const messages = validationMessages.length
        ? [...new Set(validationMessages)]
        : [error.message].filter(Boolean);
      const matchMessages = [
        ...new Set([...messages, ...(error.message ? [error.message] : [])]),
      ];

      const unavailableItems = items.filter((item) =>
        matchMessages.some((message) =>
          message.toLowerCase().includes(item.name.toLowerCase()),
        ),
      );

      if (unavailableItems.length === 0) return;

      const unavailableNames = unavailableItems.map((item) =>
        item.name.toLowerCase(),
      );
      const itemMessages = messages.filter((message) =>
        unavailableNames.some((name) =>
          message.toLowerCase().includes(name),
        ),
      );
      const notice = [...new Set(itemMessages.length ? itemMessages : messages)]
        .join(" ");

      removeItems(unavailableItems.map((item) => item.id));
      setOrderError(notice);
      setCartNotice(notice);
    }
  };

  const handleCancelOrder = async () => {
    try {
      await cancelOrder(order.order_number);
      clearOrder();
    } catch (error) {
      if (error?.status === 404) {
        clearOrder();
        setStaleOrderNumber(order.order_number);
      }
    }
  };

  if (staleOrderNumber) {
    return (
      <PageLayout>
        <PaymentStatusState
          variant="not-found"
          onBack={() => navigate("/menu", { replace: true })}
        />
      </PageLayout>
    );
  }

  return (
    <FormProvider {...methods}>
      <PageLayout>
        {isPendingCreateOrder && <CreateOrderLoading />}

        <PageLayout.Header title="Payment" />
        <PageLayout.Container>
          {orderError && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 mt-2 text-sm text-red-700 border border-red-200 rounded-lg bg-red-50"
            >
              <TriangleAlert className="size-4 mt-0.5 shrink-0" />
              <p>{orderError}</p>
            </div>
          )}
          <OrderInfo />
          <FormCustomerInformation />
          <PaymentMethod />
        </PageLayout.Container>
        <PaymentFooter
          subtotal={subtotal}
          serviceCharge={service}
          taxPercentage={tax}
          total={total}
          paymentMethod={paymentMethod}
          loadingCalculateOrder={loadingCalculateOrder}
          onSubmit={methods.handleSubmit(onSubmit)}
        />
        {order?.payment_method === "cash" && (
          <PaymentCashierDialog
            order={order}
            onCancel={handleCancelOrder}
            isPendingCancelOrder={isPendingCancelOrder}
          />
        )}
      </PageLayout>
    </FormProvider>
  );
};

export default PaymentPage;
