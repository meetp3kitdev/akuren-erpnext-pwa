import { apiRequest } from './client';
import { ERP_MODULES } from '../config/erpModules';

export function slugifyDesk(name = '') {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function deskRouteForLink(link) {
  if (!link) return '/';
  const type = String(link.type || link.link_type || '').toLowerCase();
  const target = link.link_to || link.name || link.label || '';

  if (type === 'report') {
    return `/desk/query-report/${encodeURIComponent(target)}`;
  }
  if (type === 'page') {
    const slug = slugifyDesk(target);
    if (slug === 'stock-balance' || slug === 'stock-ledger') return `/reports`;
    return `/desk/${slug}`;
  }
  if (type === 'workspace') {
    return `/desk/${slugifyDesk(target)}`;
  }
  if (target) {
    return `/doctype/${encodeURIComponent(target)}`;
  }
  return '/';
}

let cachedWorkspaces = null;

export async function fetchWorkspaces(force = false) {
  if (cachedWorkspaces && !force) return cachedWorkspaces;

  try {
    const res = await apiRequest('/api/method/frappe.desk.desktop.get_workspace_sidebar_items');
    const pages = res?.message?.pages || res?.pages || [];
    if (Array.isArray(pages) && pages.length > 0) {
      cachedWorkspaces = pages
        .filter((p) => !p.is_hidden)
        .map((p) => ({
          name: p.name,
          title: p.title || p.label || p.name,
          label: p.label || p.title || p.name,
          slug: slugifyDesk(p.name),
          module: p.module || '',
          icon: p.icon || '',
          parent_page: p.parent_page || '',
          public: p.public ?? 1,
        }));
      return cachedWorkspaces;
    }
  } catch {
    // Fallback to resource query
  }

  try {
    const res = await apiRequest('/api/resource/Workspace', {
      params: {
        fields: JSON.stringify(['name', 'title', 'label', 'module', 'icon', 'parent_page', 'sequence_id', 'is_hidden']),
        filters: JSON.stringify([['is_hidden', '=', 0], ['public', '=', 1]]),
        order_by: 'sequence_id asc, name asc',
        limit_page_length: 100,
      },
    });
    const list = res?.data || [];
    if (list.length > 0) {
      cachedWorkspaces = list.map((p) => ({
        name: p.name,
        title: p.title || p.label || p.name,
        label: p.label || p.title || p.name,
        slug: slugifyDesk(p.name),
        module: p.module || '',
        icon: p.icon || '',
        parent_page: p.parent_page || '',
      }));
      return cachedWorkspaces;
    }
  } catch {
    // Fallback to static ERP_MODULES
  }

  cachedWorkspaces = ERP_MODULES.map((m) => ({
    name: m.label,
    title: m.label,
    label: m.label,
    slug: m.id,
    module: m.label,
    fallbackRoute: m.route,
  }));
  return cachedWorkspaces;
}

export async function fetchWorkspacePage(workspaceNameOrSlug) {
  const list = await fetchWorkspaces();
  const targetSlug = slugifyDesk(workspaceNameOrSlug || 'home');
  const match =
    list.find((w) => w.slug === targetSlug || w.name.toLowerCase() === String(workspaceNameOrSlug).toLowerCase()) ||
    list.find((w) => w.slug === 'home') ||
    list[0];

  const pageName = match?.name || workspaceNameOrSlug || 'Home';

  try {
    const res = await apiRequest('/api/method/frappe.desk.desktop.get_desktop_page', {
      method: 'POST',
      body: {
        page: JSON.stringify({ name: pageName, title: match?.title || pageName }),
      },
    });
    const msg = res?.message;
    if (msg && typeof msg === 'object') {
      return {
        workspace: match || { name: pageName, title: pageName, slug: targetSlug },
        shortcuts: msg.shortcuts?.items || [],
        cards: msg.cards?.items || [],
        charts: msg.charts?.items || [],
        quickLists: msg.quick_lists?.items || [],
        numberCards: msg.number_cards?.items || [],
      };
    }
  } catch {
    // Fallback to Workspace resource
  }

  try {
    const res = await apiRequest(`/api/resource/Workspace/${encodeURIComponent(pageName)}`);
    const doc = res?.data;
    if (doc) {
      const cards = [];
      let currentCard = null;
      (doc.links || []).forEach((l) => {
        if (l.type === 'Card Break') {
          currentCard = { label: l.label, links: [] };
          cards.push(currentCard);
        } else if (l.type === 'Link') {
          if (!currentCard) {
            currentCard = { label: doc.title || doc.name, links: [] };
            cards.push(currentCard);
          }
          currentCard.links.push({
            label: l.label || l.link_to,
            type: l.link_type,
            link_to: l.link_to,
            dependencies: l.dependencies,
          });
        }
      });

      return {
        workspace: match || { name: doc.name, title: doc.title || doc.name, slug: targetSlug },
        shortcuts: (doc.shortcuts || []).map((s) => ({
          label: s.label || s.link_to,
          type: s.type,
          link_to: s.link_to,
          color: s.color,
          stats_filter: s.stats_filter,
        })),
        cards,
        charts: doc.charts || [],
        quickLists: doc.quick_lists || [],
        numberCards: doc.number_cards || [],
      };
    }
  } catch {
    // Ignore
  }

  return null;
}

export async function fetchNotifications(limit = 15) {
  try {
    const res = await apiRequest('/api/resource/Notification Log', {
      params: {
        fields: JSON.stringify(['name', 'subject', 'email_content', 'document_type', 'document_name', 'read', 'creation']),
        order_by: 'creation desc',
        limit_page_length: limit,
      },
    });
    return res?.data || [];
  } catch {
    return [];
  }
}
