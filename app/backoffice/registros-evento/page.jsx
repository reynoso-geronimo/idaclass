import { getAcceso, getRegistrosEvento } from "@/lib/backoffice";
import { DataTable } from "../data-table";
import Ingreso from "../ingreso";
import { columns, ExportButton } from "./columns";

const page = async () => {
  const { permitido, email } = await getAcceso();
  if (!permitido) return <Ingreso email={email} />;

  const registros = await getRegistrosEvento();

  return (
    <main>
      <div className="container pt-2">
        <ExportButton data={registros} />
      </div>
      <DataTable columns={columns} data={registros} />
    </main>
  );
};

export default page;

