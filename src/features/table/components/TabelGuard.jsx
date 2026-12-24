import { useTableStore } from "../store/useTableStore";
import { getTableToken } from "@/lib/table-token";
import TableNotFound from "./TableNotFound";

export default function TableGuard({ children }) {
  const table = useTableStore((state) => state.table);
  const token = getTableToken();

  if (!token || !table) {
    return <TableNotFound />;
  }

  return children;
}
