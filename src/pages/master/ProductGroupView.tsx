import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import MasterPageWrapper from "./MasterPageWrapper";


import { ERP_BASE as BASE } from "@/lib/erpBase";

const COLS: ColDef[] = [
  { title: "S.NO",             data: 0, orderable: false },
  { title: "Name",             data: 1 },
  { title: "Product Category", data: 2 },
  { title: "Created By",       data: 3 },
  { title: "Updated By",       data: 4 },
  { title: "Created At",       data: 5 },
  { title: "Updated At",       data: 6 },
  { title: "Options",          data: 7, orderable: false, searchable: false, isOptions: true },
];

export default function ProductGroupView() {
  return (
    <MasterPageWrapper
      title="Product Group"
      crumbs={[{ label: "Product Master" }, { label: "Product Group" }, { label: "View" }]}
      addButton={{ label: "Add Product Group", href: `${BASE}master/product_group_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/product_group_view_datatable`}
        columns={COLS}
        title="product_groups"
      />
    </MasterPageWrapper>
  );
}
