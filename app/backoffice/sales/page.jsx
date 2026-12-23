import { getVentas } from "../consultas";
import { DataTable } from "../data-table"
import { columns } from "./columns";
const page =async () => {
  const ventas = await getVentas()
  return (
    <main className='container'>
       <DataTable columns={columns} data={ventas}/>
      </main>
  )
}

export default page