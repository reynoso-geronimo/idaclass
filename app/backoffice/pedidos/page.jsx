import { getPedidos } from "../consultas";
import { DataTable } from "../data-table";
import { columns } from "./columns";

export default async function PedidosPage() {
  return <DataTable columns={columns} data={await getPedidos()} />;
}
