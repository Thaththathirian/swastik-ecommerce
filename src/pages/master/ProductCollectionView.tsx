import MasterDataTable, { ColDef } from "@/components/MasterDataTable";
import MasterPageWrapper from "./MasterPageWrapper";


import { ERP_BASE as BASE } from "@/lib/erpBase";

const COLS: ColDef[] = [
  { title: "#",          data: 0, orderable: false },
  { title: "Name",       data: 1 },
  { title: "Description",data: 2 },
  { title: "Options",    data: 3, orderable: false, searchable: false, isOptions: true },
];

export default function ProductCollectionView() {
  return (
    <MasterPageWrapper
      title="Product Collections"
      crumbs={[{ label: "Product Master" }, { label: "Product Collection" }, { label: "View" }]}
      addButton={{ label: "Add Collection", href: `${BASE}master/product_collection_add` }}
    >
      <MasterDataTable
        apiUrl={`${BASE}master/product_collection_view_datatable`}
        columns={COLS}
        title="product_collections"
      />
    </MasterPageWrapper>
  );
}
