import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import MasterPageWrapper from "./MasterPageWrapper";


import { ERP_BASE as BASE } from "@/lib/erpBase";

const COLS: ColDef[] = [
  { title: "S.NO",       data: 0, orderable: false },
  { title: "Value",      data: 1 },
  { title: "Created By", data: 2 },
  { title: "Updated By", data: 3 },
  { title: "Created At", data: 4 },
  { title: "Updated At", data: 5 },
  { title: "Options",    data: 6, orderable: false, searchable: false, isOptions: true },
];

export default function TaxView() {
  return (
    <MasterPageWrapper
      title="Tax View"
      crumbs={[{ label: "Product Master" }, { label: "Tax" }, { label: "View" }]}
      addButton={{ label: "Add Tax", href: `${BASE}master/tax_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/tax_view_datatable`}
        columns={COLS}
        title="tax_slabs"
      />
    </MasterPageWrapper>
  );
}
