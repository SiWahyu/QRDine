import { useNavigate, useSearchParams } from "react-router";
import PaymentSuccessDialog from "../components/PaymentSuccessDialog";
import PaymentStatusState from "../components/PaymentStatusState";
import { useOrderByNumber } from "../../order/hooks/useOrderByNumber";
import { useClearOrder } from "../../order/hooks/useOrder";
import { useEffect } from "react";
import { useClearCart } from "../../cart/hooks/useCart";

const PaymentStatusPage = () => {
  const clearCart = useClearCart();
  const clearOrder = useClearOrder();

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  const [searchParams] = useSearchParams();
  const orderNumber = searchParams.get("orderNumber");

  const {
    data: paymentOrder,
    isLoading,
    isError,
    error,
    refetch,
  } = useOrderByNumber(orderNumber);

  const order = paymentOrder?.data;
  const statuses = [order?.status, order?.payment_status]
    .filter(Boolean)
    .map((status) => status.toLowerCase());
  const isCancelled = statuses.includes("cancelled");
  const isExpired = statuses.includes("expired");
  const isFinal = statuses.some((status) =>
    ["paid", "cancelled", "expired"].includes(status),
  );

  useEffect(() => {
    if (!orderNumber || error?.status === 404 || isFinal) {
      clearOrder();
    }
  }, [orderNumber, error, isFinal, clearOrder]);

  const navigate = useNavigate();

  const handleDone = () => {
    navigate("/menu", { replace: true });
  };

  if (isLoading) {
    return <PaymentStatusState variant="loading" />;
  }

  if (!orderNumber || error?.status === 404) {
    return (
      <PaymentStatusState
        variant="not-found"
        onBack={handleDone}
      />
    );
  }

  if (isError) {
    return (
      <PaymentStatusState
        variant="error"
        onRetry={() => refetch()}
        onBack={handleDone}
      />
    );
  }

  if (isCancelled) {
    return <PaymentStatusState variant="cancelled" onBack={handleDone} />;
  }

  if (isExpired) {
    return <PaymentStatusState variant="expired" onBack={handleDone} />;
  }

  return (
    <PaymentSuccessDialog
      open={!isLoading && !isError}
      onClose={handleDone}
      paymentOrder={paymentOrder.data}
      loadingOrder={isLoading}
    />
  );
};

export default PaymentStatusPage;
