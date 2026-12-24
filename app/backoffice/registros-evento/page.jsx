import { getRegistrosEvento } from "../consultas";
import { DataTable } from "../data-table";
import { columns, ExportButton } from "./columns";

const page = async () => {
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

