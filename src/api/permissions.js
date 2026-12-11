import { apiRequest, buildApiUrl } from './client';

/**
 * Extracts window.frappe.boot JSON embedded in Desk HTML (/frappe-home -> /).
 */
export function extractFrappeBoot(html) {
  if (!html || typeof html !== 'string') return null;
  const marker = 'frappe.boot';
  const idx = html.indexOf(marker);
  if (idx === -1) return null;

  const eqIdx = html.indexOf('=', idx);
  if (eqIdx === -1) return null;

  const braceStart = html.indexOf('{', eqIdx);
  if (braceStart === -1) return null;

  // Try fast single-line parse first (standard Frappe v16 format)
  const lineEnd = html.indexOf('\n', braceStart);
  const candidateLine = (lineEnd === -1 ? html.slice(braceStart) : html.slice(braceStart, lineEnd))
    .trim()
    .replace(/;+\s*$/, '');
  try {
    return JSON.parse(candidateLine);
  } catch {
    // Fallback brace-balanced extraction
  }

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = braceStart; i < html.length; i += 1) {
    const ch = html[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(html.slice(braceStart, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

export const MODULE_FRAPPE_MAP = {
  setup: {
    sidebarKey: 'Setup',
    frappeModules: ['Setup', 'Core', 'Email', 'Printing', 'Data', 'Integrations'],
  },
  accounts: {
    sidebarKey: 'Accounts',
    frappeModules: ['Accounts'],
  },
  selling: {
    sidebarKey: 'Selling',
    frappeModules: ['Selling', 'CRM'],
  },
  buying: {
    sidebarKey: 'Buying',
    frappeModules: ['Buying'],
  },
  stock: {
    sidebarKey: 'Stock',
    frappeModules: ['Stock'],
  },
  manufacturing: {
    sidebarKey: 'Manufacturing',
    frappeModules: ['Manufacturing'],
  },
  projects: {
    sidebarKey: 'Projects',
    frappeModules: ['Projects'],
  },
  assets: {
    sidebarKey: 'Assets',
    frappeModules: ['Assets'],
  },
  quality: {
    sidebarKey: 'Quality',
    frappeModules: ['Quality Management', 'Maintenance'],
  },
};

export const DOCTYPE_PWA_ROUTES = {
  Item: '/parts',
  Warehouse: '/warehouses',
  'Stock Entry': '/stock',
  'Stock Reconciliation': '/stock/count',
};

const FRAPPE_ICON_TO_LUCIDE = {
  house: 'Home',
  home: 'Home',
  'chart-column': 'LayoutDashboard',
  'bar-chart': 'BarChart3',
  package: 'Package',
  warehouse: 'Boxes',
  'file-text': 'FileText',
  'arrow-left-right': 'ArrowLeftRight',
  truck: 'Truck',
  receipt: 'Receipt',
  scale: 'Scale',
  wrench: 'Wrench',
  layers: 'Layers',
  database: 'Database',
  settings: 'Settings',
  users: 'Users',
  building: 'Building2',
  'shopping-cart': 'ShoppingCart',
  'shopping-bag': 'ShoppingBag',
  factory: 'Factory',
  shield: 'ShieldCheck',
  printer: 'Printer',
  mail: 'Mail',
  plug: 'Plug',
  'clipboard-check': 'ClipboardCheck',
  tag: 'Tag',
};

const GROUP_ICON_MAP = {
  Reports: 'BarChart3',
  Tools: 'Wrench',
  'Serial & Batch': 'Layers',
  Setup: 'Database',
  Organization: 'Building2',
  Access: 'ShieldCheck',
  Printing: 'Printer',
  Email: 'Mail',
  Data: 'Database',
  Integrations: 'Plug',
  Settings: 'Settings',
  Transactions: 'FileText',
  Masters: 'Package',
};

function slugify(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function createEmptyPermissions() {
  return {
    loaded: false,
    email: '',
    isAdmin: false,
    roles: [],
    allowModules: [],
    dockErpnext: [],
    moduleSidebars: {},
    singleTypes: new Set(),
    canRead: new Set(),
    canCreate: new Set(),
    canWrite: new Set(),
    canDelete: new Set(),
    canSubmit: new Set(),
    canCancel: new Set(),
    canGetReport: new Set(),
    userPermissions: {},
    defaultWorkspace: '',
    userInfo: {},
    abbr: '',
    fullName: '',
    userImage: '',
  };
}

/**
 * Fetches live Frappe boot & permission matrix for the currently logged-in user.
 */
export async function fetchUserPermissions(email) {
  if (!email || email === 'Guest') {
    return createEmptyPermissions();
  }

  let boot = null;
  try {
    const res = await fetch(buildApiUrl('/frappe-home'), {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
    if (res.ok) {
      const html = await res.text();
      boot = extractFrappeBoot(html);
    }
  } catch {
    boot = null;
  }

  if (boot?.user) {
    const userBoot = boot.user;
    const info = boot.user_info?.[email] || boot.user_info?.[userBoot.name] || {};
    return {
      loaded: true,
      email: userBoot.name || email,
      isAdmin: (userBoot.name || email) === 'Administrator',
      roles: Array.isArray(userBoot.roles) ? userBoot.roles : [],
      allowModules: Array.isArray(userBoot.allow_modules) ? userBoot.allow_modules : [],
      dockErpnext: Array.isArray(boot.dock?.erpnext) ? boot.dock.erpnext : [],
      moduleSidebars: boot.module_sidebars || {},
      singleTypes: new Set(boot.single_types || []),
      canRead: new Set(userBoot.can_read || []),
      canCreate: new Set(userBoot.can_create || []),
      canWrite: new Set(userBoot.can_write || []),
      canDelete: new Set(userBoot.can_delete || []),
      canSubmit: new Set(userBoot.can_submit || []),
      canCancel: new Set(userBoot.can_cancel || []),
      canGetReport: new Set(userBoot.can_get_report || []),
      userPermissions: userBoot.user_permissions || {},
      defaultWorkspace: userBoot.default_workspace?.name || '',
      userInfo: boot.user_info || {},
      abbr: info.abbr || '',
      fullName: info.fullname || '',
      userImage: info.image || '',
    };
  }

  // Fallback for Portal-only users or environments where /frappe-home lacks boot HTML
  let roles = [];
  let allowModules = [];
  let fullName = '';
  let userImage = '';

  try {
    const rolesRes = await apiRequest('/api/method/frappe.core.doctype.user.user.get_current_user_roles');
    if (Array.isArray(rolesRes?.message)) {
      roles = rolesRes.message;
    }
  } catch {
    // Ignore
  }

  try {
    const [userRes, modsRes] = await Promise.all([
      apiRequest(`/api/resource/User/${encodeURIComponent(email)}`),
      apiRequest('/api/resource/Module%20Def', {
        params: { fields: JSON.stringify(['name']), limit_page_length: 100 },
      }).catch(() => ({ data: [] })),
    ]);
    const userDoc = userRes?.data;
    if (userDoc) {
      fullName = userDoc.full_name || '';
      userImage = userDoc.user_image || '';
      const blocked = new Set((userDoc.block_modules || []).map((b) => b.module));
      const allModNames = (modsRes?.data || []).map((m) => m.name);
      if (allModNames.length > 0) {
        allowModules = allModNames.filter((m) => !blocked.has(m));
      }
      if (roles.length === 0 && Array.isArray(userDoc.roles)) {
        roles = userDoc.roles.map((r) => r.role);
      }
    }
  } catch {
    // Ignore
  }

  return {
    ...createEmptyPermissions(),
    loaded: true,
    email,
    isAdmin: email === 'Administrator',
    roles,
    allowModules,
    fullName,
    userImage,
  };
}

export function getUserAbbr(user, permissions) {
  if (permissions?.abbr) return permissions.abbr.toUpperCase();
  const raw = (user?.full_name || permissions?.fullName || user?.name || 'A').trim();
  const parts = raw.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0]?.[0] || 'A').toUpperCase();
}

export function hasRole(permissions, roleName) {
  if (!permissions?.loaded || permissions.isAdmin) return true;
  if ((permissions.roles || []).includes('System Manager')) {
    return (permissions.roles || []).includes(roleName) || roleName === 'System Manager';
  }
  return (permissions.roles || []).includes(roleName);
}

export function canEditUsers(permissions) {
  if (!permissions?.loaded) return false;
  if (permissions.isAdmin) return true;
  return (
    (permissions.roles || []).includes('System Manager') &&
    (permissions.canWrite?.size === 0 || permissions.canWrite.has('User'))
  );
}

export function canReadDocType(permissions, doctype) {
  if (!doctype) return true;
  if (!permissions?.loaded || permissions.isAdmin) return true;
  if (permissions.canRead?.size > 0) return permissions.canRead.has(doctype);
  return true;
}

export function canCreateDocType(permissions, doctype) {
  if (!doctype) return true;
  if (!permissions?.loaded || permissions.isAdmin) return true;
  if (permissions.canCreate?.size > 0) return permissions.canCreate.has(doctype);
  return canReadDocType(permissions, doctype);
}

export function canAccessReport(permissions, reportName) {
  if (!reportName) return true;
  if (!permissions?.loaded || permissions.isAdmin) return true;
  if (permissions.canGetReport?.size > 0) return permissions.canGetReport.has(reportName);
  return true;
}

export function isModulePermitted(moduleId, permissions) {
  if (!permissions?.loaded || permissions.isAdmin) return true;
  const mapping = MODULE_FRAPPE_MAP[moduleId];
  if (!mapping) return false;

  // Prefer server-resolved dock + module_sidebars when present (Frappe v16 truth)
  const hasServerDock = Array.isArray(permissions.dockErpnext) && permissions.dockErpnext.length > 0;
  const hasServerSidebars =
    permissions.moduleSidebars && Object.keys(permissions.moduleSidebars).length > 0;

  if (hasServerDock) {
    const visibleInDock = permissions.dockErpnext.some(
      (d) =>
        !Number(d.hidden) &&
        (d.link_to === mapping.sidebarKey || d.title === mapping.sidebarKey)
    );
    if (!visibleInDock) return false;
    if (hasServerSidebars && !permissions.moduleSidebars[mapping.sidebarKey]) {
      return false;
    }
    return true;
  }

  if (hasServerSidebars) {
    return Boolean(permissions.moduleSidebars[mapping.sidebarKey]);
  }

  if (Array.isArray(permissions.allowModules) && permissions.allowModules.length > 0) {
    return mapping.frappeModules.some((m) => permissions.allowModules.includes(m));
  }

  return true;
}

export function getPermittedModules(erpModules, permissions) {
  if (!permissions?.loaded || permissions.isAdmin) return erpModules;
  const filtered = erpModules.filter((m) => isModulePermitted(m.id, permissions));
  return filtered;
}

function mapFrappeSidebarItem(item, moduleDef, permissions) {
  const linkType = item.link_type || '';
  const linkTo = item.link_to || '';
  const label = item.label || linkTo;
  const mappedIcon = FRAPPE_ICON_TO_LUCIDE[item.icon] || undefined;

  if (linkType === 'Workspace') {
    const route = linkTo === 'Home' ? '/desk/home' : `/desk/${slugify(linkTo)}`;
    return { label, route, icon: mappedIcon || 'Home' };
  }

  if (linkType === 'Dashboard') {
    return { label, route: '/', icon: mappedIcon || 'LayoutDashboard' };
  }

  if (linkType === 'Report') {
    return {
      label,
      report: linkTo,
      route: `/desk/query-report/${encodeURIComponent(linkTo)}`,
      icon: mappedIcon || 'BarChart3',
    };
  }

  if (linkType === 'Page') {
    return {
      label,
      page: linkTo,
      route: `/page/${encodeURIComponent(linkTo)}`,
      icon: mappedIcon || 'ShieldCheck',
    };
  }

  if (linkType === 'DocType' && linkTo) {
    // Preserve PWA-enhanced views inside Stock while using standard DocType routes elsewhere
    if (moduleDef.id === 'stock' && DOCTYPE_PWA_ROUTES[linkTo]) {
      return {
        label,
        doctype: linkTo,
        route: DOCTYPE_PWA_ROUTES[linkTo],
        icon: mappedIcon || 'FileText',
      };
    }

    const isSingle =
      permissions?.singleTypes?.has(linkTo) ||
      linkTo.endsWith(' Settings') ||
      linkTo === 'Global Defaults';
    return {
      label,
      doctype: linkTo,
      isSingle,
      route: isSingle
        ? `/settings/${encodeURIComponent(linkTo)}`
        : `/doctype/${encodeURIComponent(linkTo)}`,
      icon: mappedIcon || (isSingle ? 'Settings' : 'FileText'),
    };
  }

  return null;
}

/**
 * Resolves a module's sidebar items using Frappe boot.module_sidebars (server-filtered)
 * or falling back cleanly to static ERP_MODULES filtered by canRead/canGetReport.
 */
export function resolveModuleWithPermissions(moduleDef, permissions) {
  if (!moduleDef) return null;

  const mapping = MODULE_FRAPPE_MAP[moduleDef.id];
  const bootSidebar = mapping ? permissions?.moduleSidebars?.[mapping.sidebarKey] : null;

  if (bootSidebar && Array.isArray(bootSidebar.items) && bootSidebar.items.length > 0) {
    const topLinks = [];
    const groups = [];
    const bottomLinks = [];
    let currentGroup = null;
    let seenGroup = false;

    for (const rawItem of bootSidebar.items) {
      if (rawItem.type === 'Section Break') {
        seenGroup = true;
        currentGroup = {
          title: rawItem.label || 'More',
          icon: GROUP_ICON_MAP[rawItem.label] || 'FolderOpen',
          defaultOpen: false,
          items: [],
        };
        groups.push(currentGroup);
        continue;
      }

      const mapped = mapFrappeSidebarItem(rawItem, moduleDef, permissions);
      if (!mapped) continue;

      if (Number(rawItem.child)) {
        if (!currentGroup) {
          currentGroup = { title: 'More', icon: 'FolderOpen', defaultOpen: false, items: [] };
          groups.push(currentGroup);
        }
        currentGroup.items.push(mapped);
      } else if (seenGroup) {
        currentGroup = null;
        bottomLinks.push(mapped);
      } else {
        topLinks.push(mapped);
      }
    }

    return {
      ...moduleDef,
      topLinks,
      groups: groups.filter((g) => g.items.length > 0),
      bottomLinks,
    };
  }

  if (!permissions?.loaded || permissions.isAdmin) {
    return moduleDef;
  }

  const filterItem = (item) => {
    if (item.doctype && !canReadDocType(permissions, item.doctype)) return false;
    if (item.route?.startsWith('/desk/query-report/')) {
      const rpt = decodeURIComponent(item.route.replace('/desk/query-report/', ''));
      if (!canAccessReport(permissions, rpt)) return false;
    }
    return true;
  };

  return {
    ...moduleDef,
    topLinks: (moduleDef.topLinks || []).filter(filterItem),
    groups: (moduleDef.groups || [])
      .map((g) => ({ ...g, items: (g.items || []).filter(filterItem) }))
      .filter((g) => g.items.length > 0),
    bottomLinks: (moduleDef.bottomLinks || []).filter(filterItem),
  };
}
