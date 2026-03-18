import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import MasterPageWrapper from "./MasterPageWrapper";


import { ERP_BASE as BASE } from "@/lib/erpBase";

const COLS: ColDef[] = [
  { title: "S.NO",          data: 0, orderable: false },
  { title: "Name",          data: 1 },
  { title: "Product Group", data: 2 },
  { title: "Created By",    data: 3 },
  { title: "Updated By",    data: 4 },
  { title: "Created At",    data: 5 },
  { title: "Updated At",    data: 6 },
  { title: "Options",       data: 7, orderable: false, searchable: false, isOptions: true },
];

export default function ProductModelView() {
  return (
    <MasterPageWrapper
      title="Product Model View"
      crumbs={[{ label: "Product Master" }, { label: "Product Model" }, { label: "View" }]}
      addButton={{ label: "Add Product Model", href: `${BASE}master/product_model_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/product_model_view_datatable`}
        columns={COLS}
        title="product_models"
      />
    </MasterPageWrapper>
  );
}
