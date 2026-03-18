import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import MasterPageWrapper from "./MasterPageWrapper";


import { ERP_BASE as BASE } from "@/lib/erpBase";

const COLS: ColDef[] = [
  { title: "#",            data: 0, orderable: false },
  { title: "Name",         data: 1 },
  { title: "Primary Rack", data: 2 },
  { title: "Options",      data: 3, orderable: false, searchable: false, isOptions: true },
];

export default function SubRackView() {
  return (
    <MasterPageWrapper
      title="Sub-Rack List"
      crumbs={[{ label: "Product Master" }, { label: "Sub-Rack" }, { label: "View" }]}
      addButton={{ label: "Add Sub-Rack", href: `${BASE}master/sub_rack_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/sub_rack_view_datatable`}
        columns={COLS}
        title="sub_racks"
      />
    </MasterPageWrapper>
  );
}
