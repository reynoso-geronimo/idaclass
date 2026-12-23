import { getAcceso, getContactos } from "@/lib/backoffice";
import { DataTable } from "../data-table";
import Ingreso from "../ingreso";
import { columns, ExportButton } from "./columns";
const page = async () => {
  const { permitido, email } = await getAcceso();
  if (!permitido) return <Ingreso email={email} />;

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
