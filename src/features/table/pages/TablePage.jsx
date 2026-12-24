import { useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { useTable } from "../hooks/useTable";
import { useTableActions } from "../hooks/useTableActions";
import TableNotFound from "../components/TableNotFound";
import PageLayout from "@/layouts/PageLayout";
import TableLoading from "../components/TableLoading";
import {
  clearTableSession,
  setTableToken,
} from "@/lib/table-token";

export default function TablePage() {
  const { token } = useParams();

  const navigate = useNavigate();

  const { data: table, isLoading, isError, refetch } = useTable(token);

  const { setTable } = useTableActions();

  useEffect(() => {
    if (!token) return;

    setTableToken(token);
  }, [token]);

  useEffect(() => {
    if (!table) return;

    setTableToken(token);
    setTable(table);

    navigate("/menu", {
      replace: true,
    });
  }, [table, token, navigate, setTable]);

  useEffect(() => {
    if (!isError) return;

    clearTableSession();
  }, [isError]);

  if (isLoading) {
    return (
      <PageLayout>
        <TableLoading />
      </PageLayout>
    );
  }

  if (isError) {
    return (
      <PageLayout>
        <TableNotFound onRetry={() => refetch()} />
      </PageLayout>
    );
  }

  return null;
}
