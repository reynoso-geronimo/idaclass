import { getContactos } from "../consultas";
import { DataTable } from "../data-table";
import { columns, ExportButton } from "./columns";
const page = async () => {
  const Contacto = await getContactos();
  return (
    <main>
      <div className="container pt-2">
       
        <ExportButton data={Contacto} />
      </div>
      <DataTable columns={columns} data={Contacto} />
    </main>
  );
};

export default page;
