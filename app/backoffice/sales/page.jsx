import { getAcceso, getVentas } from "@/lib/backoffice";
import { DataTable } from "../data-table"
import Ingreso from "../ingreso";
import { columns } from "./columns";
const page =async () => {
  const { permitido, email } = await getAcceso()
  if (!permitido) return <Ingreso email={email}/>

  const ventas = await getVentas()
  return (
    <main className='container'>
       <DataTable columns={columns} data={ventas}/>
      </main>
  )
}

export default page