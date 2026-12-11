import { apiRequest } from './client';
import { isSandboxMode, mergeSandboxBins, mergeSandboxList } from './sandboxStore';

export async function fetchWarehouses({ includeGroups = true } = {}) {
  const filters = [['disabled', '=', 0]];
  if (!includeGroups) {
    filters.push(['is_group', '=', 0]);
  }
  const res = await apiRequest('/api/resource/Warehouse', {
    params: {
      fields: JSON.stringify([
        'name',
        'warehouse_name',
        'parent_warehouse',
        'is_group',
        'warehouse_type',
        'company',
      ]),
      filters: JSON.stringify(filters),
      order_by: 'is_group desc, name asc',
      limit_page_length: 200,
    },
  });
  const remote = res?.data || [];
  return isSandboxMode() ? mergeSandboxList('Warehouse', remote) : remote;
}

export async function fetchWarehouseBins(warehouse) {
  const filters = [];
  if (warehouse && warehouse !== 'ALL') {
    filters.push(['warehouse', '=', warehouse]);
  }
  const res = await apiRequest('/api/resource/Bin', {
    params: {
      fields: JSON.stringify([
        'name',
        'item_code',
        'warehouse',
        'actual_qty',
        'reserved_qty',
        'ordered_qty',
        'projected_qty',
        'stock_uom',
        'valuation_rate',
      ]),
      filters: JSON.stringify(filters),
      order_by: 'actual_qty desc',
      limit_page_length: 500,
    },
  });
  const remote = res?.data || [];
  return isSandboxMode() ? mergeSandboxBins(remote, { warehouse }) : remote;
}
