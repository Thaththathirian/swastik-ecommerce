import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import MasterPageWrapper from "./MasterPageWrapper";


import { ERP_BASE as BASE } from "@/lib/erpBase";

const COLS: ColDef[] = [
  { title: "#",            data: 0, orderable: false },
  { title: "Name",         data: 1 },
  { title: "Sub-Rack",     data: 2 },
  { title: "Primary Rack", data: 3 },
  { title: "Options",      data: 4, orderable: false, searchable: false, isOptions: true },
];

export default function BinNumberView() {
  return (
    <MasterPageWrapper
      title="Bin Number List"
      crumbs={[{ label: "Product Master" }, { label: "Bin Number" }, { label: "View" }]}
      addButton={{ label: "Add Bin Number", href: `${BASE}master/bin_number_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/bin_number_view_datatable`}
        columns={COLS}
        title="bin_numbers"
      />
    </MasterPageWrapper>
  );
}
