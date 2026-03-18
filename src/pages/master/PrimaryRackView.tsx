import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import MasterPageWrapper from "./MasterPageWrapper";


import { ERP_BASE as BASE } from "@/lib/erpBase";

const COLS: ColDef[] = [
  { title: "#",      data: 0, orderable: false },
  { title: "Name",   data: 1 },
  { title: "Options",data: 2, orderable: false, searchable: false, isOptions: true },
];

export default function PrimaryRackView() {
  return (
    <MasterPageWrapper
      title="Primary Rack List"
      crumbs={[{ label: "Product Master" }, { label: "Primary Rack" }, { label: "View" }]}
      addButton={{ label: "Add Primary Rack", href: `${BASE}master/primary_rack_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/primary_rack_view_datatable`}
        columns={COLS}
        title="primary_racks"
      />
    </MasterPageWrapper>
  );
}
