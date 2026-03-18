import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import MasterPageWrapper from "./MasterPageWrapper";


import { ERP_BASE as BASE } from "@/lib/erpBase";

const COLS: ColDef[] = [
  { title: "S.NO",       data: 0, orderable: false },
  { title: "Name",       data: 1 },
  { title: "Created By", data: 2 },
  { title: "Updated By", data: 3 },
  { title: "Created At", data: 4 },
  { title: "Updated At", data: 5 },
  { title: "Options",    data: 6, orderable: false, searchable: false, isOptions: true },
];

export default function ProductCategoryView() {
  return (
    <MasterPageWrapper
      title="Product Category View"
      crumbs={[{ label: "Product Master" }, { label: "Product Category" }, { label: "View" }]}
      addButton={{ label: "Add Product Category", href: `${BASE}master/product_category_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/product_category_view_datatable`}
        columns={COLS}
        title="product_categories"
      />
    </MasterPageWrapper>
  );
}
