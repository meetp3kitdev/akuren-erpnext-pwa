export const ERP_MODULES = [
  {
    id: 'setup',
    label: 'Setup',
    icon: 'SlidersHorizontal',
    route: '/desk/setup/home',
    description: 'Company, Users, Organization, Access, Printing, Email, Data & System Settings',
    topLinks: [
      { label: 'Home', route: '/desk/setup/home', icon: 'Home' },
      { label: 'Company', route: '/doctype/Company', doctype: 'Company', icon: 'Building2' },
      { label: 'Users', route: '/doctype/User', doctype: 'User', icon: 'Users' },
    ],
    groups: [
      {
        title: 'Organization',
        icon: 'Building2',
        defaultOpen: true,
        items: [
          { label: 'Branch', route: '/doctype/Branch', doctype: 'Branch' },
          { label: 'Department', route: '/doctype/Department', doctype: 'Department' },
          { label: 'Designation', route: '/doctype/Designation', doctype: 'Designation' },
          { label: 'Holiday List', route: '/doctype/Holiday%20List', doctype: 'Holiday List' },
        ],
      },
      {
        title: 'Access',
        icon: 'ShieldCheck',
        defaultOpen: false,
        items: [
          { label: 'Role', route: '/doctype/Role', doctype: 'Role' },
          { label: 'Role Permissions', route: '/doctype/Custom%20DocPerm', doctype: 'Custom DocPerm' },
          { label: 'User Permissions', route: '/doctype/User%20Permission', doctype: 'User Permission' },
          { label: 'Authorization Rule', route: '/doctype/Authorization%20Rule', doctype: 'Authorization Rule' },
        ],
      },
      {
        title: 'Printing',
        icon: 'Printer',
        defaultOpen: false,
        items: [
          { label: 'Letter Head', route: '/doctype/Letter%20Head', doctype: 'Letter Head' },
          { label: 'Print Format', route: '/doctype/Print%20Format', doctype: 'Print Format' },
          { label: 'Print Settings', route: '/settings/Print%20Settings', doctype: 'Print Settings', isSingle: true },
        ],
      },
      {
        title: 'Email',
        icon: 'Mail',
        defaultOpen: false,
        items: [
          { label: 'Email Account', route: '/doctype/Email%20Account', doctype: 'Email Account' },
          { label: 'Email Template', route: '/doctype/Email%20Template', doctype: 'Email Template' },
          { label: 'Email Digest', route: '/doctype/Email%20Digest', doctype: 'Email Digest' },
        ],
      },
      {
        title: 'Data',
        icon: 'Database',
        defaultOpen: false,
        items: [
          { label: 'Data Import', route: '/doctype/Data%20Import', doctype: 'Data Import' },
          { label: 'Rename Tool', route: '/settings/Rename%20Tool', doctype: 'Rename Tool', isSingle: true },
          { label: 'Bulk Transaction Log', route: '/doctype/Bulk%20Transaction%20Log', doctype: 'Bulk Transaction Log' },
          { label: 'Transaction Deletion Request', route: '/doctype/Transaction%20Deletion%20Request', doctype: 'Transaction Deletion Request' },
        ],
      },
      {
        title: 'Integrations',
        icon: 'Plug',
        defaultOpen: false,
        items: [
          { label: 'Incoming Call Settings', route: '/doctype/Incoming%20Call%20Settings', doctype: 'Incoming Call Settings' },
          { label: 'Voice Call Settings', route: '/doctype/Voice%20Call%20Settings', doctype: 'Voice Call Settings' },
          { label: 'Call Log', route: '/doctype/Call%20Log', doctype: 'Call Log' },
          { label: 'Telephony Call Type', route: '/doctype/Telephony%20Call%20Type', doctype: 'Telephony Call Type' },
          { label: 'Communication Medium', route: '/doctype/Communication%20Medium', doctype: 'Communication Medium' },
          { label: 'Code List', route: '/doctype/Code%20List', doctype: 'Code List' },
          { label: 'Common Code', route: '/doctype/Common%20Code', doctype: 'Common Code' },
        ],
      },
    ],
    bottomLinks: [
      { label: 'System Settings', route: '/settings/System%20Settings', doctype: 'System Settings', isSingle: true, icon: 'Settings' },
      { label: 'Global Defaults', route: '/settings/Global%20Defaults', doctype: 'Global Defaults', isSingle: true, icon: 'Globe' },
    ],
  },
  {
    id: 'accounting',
    label: 'Accounting',
    icon: 'Calculator',
    route: '/module/accounting',
    description: 'Invoices, Payments, Journal Entries, Accounts & Financial Reports',
    topLinks: [
      { label: 'Home', route: '/desk/accounting', icon: 'Home' },
      { label: 'Sales Invoice', route: '/doctype/Sales%20Invoice', doctype: 'Sales Invoice' },
      { label: 'Purchase Invoice', route: '/doctype/Purchase%20Invoice', doctype: 'Purchase Invoice' },
      { label: 'Payment Entry', route: '/doctype/Payment%20Entry', doctype: 'Payment Entry' },
    ],
    groups: [
      {
        title: 'General Ledger & Masters',
        icon: 'Landmark',
        defaultOpen: true,
        items: [
          { label: 'Journal Entry', route: '/doctype/Journal%20Entry', doctype: 'Journal Entry' },
          { label: 'Account', route: '/doctype/Account', doctype: 'Account' },
          { label: 'Cost Center', route: '/doctype/Cost%20Center', doctype: 'Cost Center' },
          { label: 'Fiscal Year', route: '/doctype/Fiscal%20Year', doctype: 'Fiscal Year' },
          { label: 'Mode of Payment', route: '/doctype/Mode%20of%20Payment', doctype: 'Mode of Payment' },
        ],
      },
      {
        title: 'Financial Reports',
        icon: 'BarChart3',
        defaultOpen: false,
        items: [
          { label: 'General Ledger', route: '/desk/query-report/General%20Ledger' },
          { label: 'Trial Balance', route: '/desk/query-report/Trial%20Balance' },
          { label: 'Profit and Loss Statement', route: '/desk/query-report/Profit%20and%20Loss%20Statement' },
          { label: 'Balance Sheet', route: '/desk/query-report/Balance%20Sheet' },
          { label: 'Accounts Receivable', route: '/desk/query-report/Accounts%20Receivable' },
          { label: 'Accounts Payable', route: '/desk/query-report/Accounts%20Payable' },
        ],
      },
    ],
    bottomLinks: [
      { label: 'Accounts Settings', route: '/settings/Accounts%20Settings', doctype: 'Accounts Settings', isSingle: true, icon: 'Settings' },
    ],
  },
  {
    id: 'stock',
    label: 'Stock',
    icon: 'Package',
    route: '/module/stock',
    description: 'Items, Warehouses, Stock Entries, Reconciliation & Bins',
    topLinks: [
      { label: 'Home', route: '/', icon: 'Home' },
      { label: 'Item (Mobile Parts)', route: '/parts', doctype: 'Item' },
      { label: 'Barcode & QR Scan', route: '/scan' },
      { label: 'Stock Operations', route: '/stock', doctype: 'Stock Entry' },
    ],
    groups: [
      {
        title: 'Items & Catalogue',
        icon: 'Package',
        defaultOpen: true,
        items: [
          { label: 'Item List (Full DocType)', route: '/doctype/Item', doctype: 'Item' },
          { label: 'Item Group', route: '/doctype/Item%20Group', doctype: 'Item Group' },
          { label: 'Price List', route: '/doctype/Price%20List', doctype: 'Price List' },
          { label: 'UOM', route: '/doctype/UOM', doctype: 'UOM' },
          { label: 'Brand', route: '/doctype/Brand', doctype: 'Brand' },
        ],
      },
      {
        title: 'Stock Transactions',
        icon: 'ArrowLeftRight',
        defaultOpen: true,
        items: [
          { label: 'Stock Entry (All Docs)', route: '/doctype/Stock%20Entry', doctype: 'Stock Entry' },
          { label: 'Material Request', route: '/doctype/Material%20Request', doctype: 'Material Request' },
          { label: 'Stock Reconciliation', route: '/stock/count', doctype: 'Stock Reconciliation' },
          { label: 'Delivery Note', route: '/doctype/Delivery%20Note', doctype: 'Delivery Note' },
          { label: 'Purchase Receipt', route: '/doctype/Purchase%20Receipt', doctype: 'Purchase Receipt' },
        ],
      },
      {
        title: 'Warehouses & Tracking',
        icon: 'Boxes',
        defaultOpen: false,
        items: [
          { label: 'Warehouses & Bins', route: '/warehouses', doctype: 'Warehouse' },
          { label: 'Warehouse Master', route: '/doctype/Warehouse', doctype: 'Warehouse' },
          { label: 'Batch', route: '/doctype/Batch', doctype: 'Batch' },
          { label: 'Serial No', route: '/doctype/Serial%20No', doctype: 'Serial No' },
          { label: 'Quality Inspection', route: '/doctype/Quality%20Inspection', doctype: 'Quality Inspection' },
        ],
      },
      {
        title: 'Stock Reports',
        icon: 'BarChart3',
        defaultOpen: false,
        items: [
          { label: 'Stock Balance', route: '/desk/query-report/Stock%20Balance' },
          { label: 'Stock Ledger', route: '/desk/query-report/Stock%20Ledger' },
          { label: 'Low Stock Alerts', route: '/reports?tab=low' },
        ],
      },
    ],
    bottomLinks: [
      { label: 'Stock Settings', route: '/settings/Stock%20Settings', doctype: 'Stock Settings', isSingle: true, icon: 'Settings' },
    ],
  },
  {
    id: 'buying',
    label: 'Buying',
    icon: 'ShoppingCart',
    route: '/module/buying',
    description: 'Suppliers, RFQs, Purchase Orders, Receipts & Invoices',
    topLinks: [
      { label: 'Home', route: '/desk/buying', icon: 'Home' },
      { label: 'Supplier', route: '/doctype/Supplier', doctype: 'Supplier' },
      { label: 'Purchase Order', route: '/doctype/Purchase%20Order', doctype: 'Purchase Order' },
    ],
    groups: [
      {
        title: 'Buying Transactions',
        icon: 'ShoppingBag',
        defaultOpen: true,
        items: [
          { label: 'Material Request', route: '/doctype/Material%20Request', doctype: 'Material Request' },
          { label: 'Request for Quotation', route: '/doctype/Request%20for%20Quotation', doctype: 'Request for Quotation' },
          { label: 'Supplier Quotation', route: '/doctype/Supplier%20Quotation', doctype: 'Supplier Quotation' },
          { label: 'Purchase Receipt', route: '/doctype/Purchase%20Receipt', doctype: 'Purchase Receipt' },
          { label: 'Purchase Invoice', route: '/doctype/Purchase%20Invoice', doctype: 'Purchase Invoice' },
        ],
      },
      {
        title: 'Suppliers & Pricing',
        icon: 'Users',
        defaultOpen: false,
        items: [
          { label: 'Supplier Group', route: '/doctype/Supplier%20Group', doctype: 'Supplier Group' },
          { label: 'Item Price', route: '/doctype/Item%20Price', doctype: 'Item Price' },
        ],
      },
      {
        title: 'Buying Reports',
        icon: 'BarChart3',
        defaultOpen: false,
        items: [
          { label: 'Purchase Order Analysis', route: '/desk/query-report/Purchase%20Order%20Analysis' },
          { label: 'Purchase Analytics', route: '/desk/query-report/Purchase%20Analytics' },
        ],
      },
    ],
    bottomLinks: [
      { label: 'Buying Settings', route: '/settings/Buying%20Settings', doctype: 'Buying Settings', isSingle: true, icon: 'Settings' },
    ],
  },
  {
    id: 'selling',
    label: 'Selling',
    icon: 'Store',
    route: '/module/selling',
    description: 'Customers, Quotations, Sales Orders, Items & Selling Reports',
    topLinks: [
      { label: 'Home', route: '/desk/selling', icon: 'Home' },
      { label: 'Dashboard', route: '/', icon: 'LayoutDashboard' },
      { label: 'Customer', route: '/doctype/Customer', doctype: 'Customer' },
      { label: 'Quotation', route: '/doctype/Quotation', doctype: 'Quotation' },
      { label: 'Sales Order', route: '/doctype/Sales%20Order', doctype: 'Sales Order' },
      { label: 'Delivery Note', route: '/doctype/Delivery%20Note', doctype: 'Delivery Note' },
      { label: 'Sales Invoice', route: '/doctype/Sales%20Invoice', doctype: 'Sales Invoice' },
    ],
    groups: [
      {
        title: 'Items',
        icon: 'Package',
        defaultOpen: true,
        items: [
          { label: 'Item', route: '/parts', doctype: 'Item' },
          { label: 'Price List', route: '/doctype/Price%20List', doctype: 'Price List' },
          { label: 'Pricing Rule', route: '/doctype/Pricing%20Rule', doctype: 'Pricing Rule' },
        ],
      },
      {
        title: 'CRM & Customers',
        icon: 'Users',
        defaultOpen: false,
        items: [
          { label: 'Lead', route: '/doctype/Lead', doctype: 'Lead' },
          { label: 'Opportunity', route: '/doctype/Opportunity', doctype: 'Opportunity' },
          { label: 'Customer Group', route: '/doctype/Customer%20Group', doctype: 'Customer Group' },
          { label: 'Territory', route: '/doctype/Territory', doctype: 'Territory' },
        ],
      },
      {
        title: 'Reports',
        icon: 'BarChart3',
        defaultOpen: false,
        items: [
          { label: 'Sales Analytics', route: '/desk/query-report/Sales%20Analytics' },
          { label: 'Sales Order Analysis', route: '/desk/query-report/Sales%20Order%20Analysis' },
          { label: 'Sales Register', route: '/desk/query-report/Sales%20Register' },
        ],
      },
    ],
    bottomLinks: [
      { label: 'Selling Settings', route: '/settings/Selling%20Settings', doctype: 'Selling Settings', isSingle: true, icon: 'Settings' },
    ],
  },
  {
    id: 'manufacturing',
    label: 'Manufacturing',
    icon: 'Factory',
    route: '/module/manufacturing',
    description: 'Bill of Materials, Work Orders, Production Plans & Job Cards',
    topLinks: [
      { label: 'Home', route: '/desk/manufacturing', icon: 'Home' },
      { label: 'BOM', route: '/doctype/BOM', doctype: 'BOM' },
      { label: 'Work Order', route: '/doctype/Work%20Order', doctype: 'Work Order' },
      { label: 'Job Card', route: '/doctype/Job%20Card', doctype: 'Job Card' },
    ],
    groups: [
      {
        title: 'Production & Planning',
        icon: 'Factory',
        defaultOpen: true,
        items: [
          { label: 'Production Plan', route: '/doctype/Production%20Plan', doctype: 'Production Plan' },
          { label: 'Workstation', route: '/doctype/Workstation', doctype: 'Workstation' },
          { label: 'Operation', route: '/doctype/Operation', doctype: 'Operation' },
          { label: 'Routing', route: '/doctype/Routing', doctype: 'Routing' },
        ],
      },
      {
        title: 'Manufacturing Reports',
        icon: 'BarChart3',
        defaultOpen: false,
        items: [
          { label: 'BOM Stock Report', route: '/desk/query-report/BOM%20Stock%20Report' },
          { label: 'Work Order Summary', route: '/desk/query-report/Work%20Order%20Summary' },
        ],
      },
    ],
    bottomLinks: [
      { label: 'Manufacturing Settings', route: '/settings/Manufacturing%20Settings', doctype: 'Manufacturing Settings', isSingle: true, icon: 'Settings' },
    ],
  },
  {
    id: 'hr_assets',
    label: 'HR & Projects',
    icon: 'HeartHandshake',
    route: '/module/hr_assets',
    description: 'Employees, Attendance, Leave, Projects, Tasks & Assets',
    topLinks: [
      { label: 'Employee', route: '/doctype/Employee', doctype: 'Employee' },
      { label: 'Project', route: '/doctype/Project', doctype: 'Project' },
      { label: 'Asset', route: '/doctype/Asset', doctype: 'Asset' },
    ],
    groups: [
      {
        title: 'Human Resources',
        icon: 'Users',
        defaultOpen: true,
        items: [
          { label: 'Attendance', route: '/doctype/Attendance', doctype: 'Attendance' },
          { label: 'Leave Application', route: '/doctype/Leave%20Application', doctype: 'Leave Application' },
          { label: 'Department', route: '/doctype/Department', doctype: 'Department' },
          { label: 'Designation', route: '/doctype/Designation', doctype: 'Designation' },
        ],
      },
      {
        title: 'Projects & Assets',
        icon: 'FolderKanban',
        defaultOpen: false,
        items: [
          { label: 'Task', route: '/doctype/Task', doctype: 'Task' },
          { label: 'Timesheet', route: '/doctype/Timesheet', doctype: 'Timesheet' },
          { label: 'Asset Category', route: '/doctype/Asset%20Category', doctype: 'Asset Category' },
          { label: 'Asset Maintenance', route: '/doctype/Asset%20Maintenance', doctype: 'Asset Maintenance' },
        ],
      },
    ],
  },
  {
    id: 'quality_reports',
    label: 'Reports & Quality',
    icon: 'Award',
    route: '/reports',
    description: 'All ERPNext Reports, Stock Balance, Stock Ledger & Quality Inspections',
    topLinks: [
      { label: 'All Reports Center', route: '/reports', icon: 'BarChart3' },
      { label: 'Quality Inspection', route: '/doctype/Quality%20Inspection', doctype: 'Quality Inspection' },
    ],
    groups: [
      {
        title: 'Quick Reports',
        icon: 'BarChart3',
        defaultOpen: true,
        items: [
          { label: 'Stock Balance', route: '/reports?tab=balance' },
          { label: 'Stock Ledger', route: '/reports?tab=ledger' },
          { label: 'Low Stock Alerts', route: '/reports?tab=low' },
          { label: 'General Ledger', route: '/reports?tab=gl' },
          { label: 'All ERPNext Reports', route: '/reports?tab=all' },
        ],
      },
    ],
  },
];

export const ALL_DOCTYPES_INDEX = ERP_MODULES.flatMap((mod) => [
  ...(mod.topLinks || []).map((i) => ({ ...i, moduleId: mod.id, moduleLabel: mod.label })),
  ...(mod.groups || []).flatMap((grp) =>
    grp.items.map((i) => ({
      ...i,
      moduleId: mod.id,
      moduleLabel: mod.label,
      groupTitle: grp.title,
    }))
  ),
  ...(mod.bottomLinks || []).map((i) => ({ ...i, moduleId: mod.id, moduleLabel: mod.label })),
]);
