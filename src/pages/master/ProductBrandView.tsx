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

export default function ProductBrandView() {
  return (
    <MasterPageWrapper
      title="Product Brand View"
      crumbs={[{ label: "Product Master" }, { label: "Product Brand" }, { label: "View" }]}
      addButton={{ label: "Add Product Brand", href: `${BASE}master/product_brand_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/product_brand_view_datatable`}
        columns={COLS}
        title="product_brands"
      />
    </MasterPageWrapper>
  );
}
