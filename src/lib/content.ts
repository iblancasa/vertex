import { getCollection, type CollectionEntry } from 'astro:content';
import { includeDrafts } from '@/config/env';

export type PageEntry = CollectionEntry<'servicios'> | CollectionEntry<'motivos'>;

const isPublishable = (entry: PageEntry) => includeDrafts || entry.data.review.status === 'aprobado';
const byOrder = (a: PageEntry, b: PageEntry) => a.data.order - b.data.order;

/** Servicios que entran en este build, ordenados. */
export async function getServices() {
  return (await getCollection('servicios', isPublishable)).sort(byOrder);
}

/** Motivos de consulta que entran en este build, ordenados. */
export async function getReasons() {
  return (await getCollection('motivos', isPublishable)).sort(byOrder);
}

export async function getAllPages(): Promise<PageEntry[]> {
  return [...(await getServices()), ...(await getReasons())];
}

/** Busca páginas por URL conservando el orden pedido. Ignora las no publicables. */
export async function getPagesByUrl(urls: readonly string[]) {
  const all = await getAllPages();
  return urls.map((url) => all.find((p) => p.data.url === url)).filter((p): p is PageEntry => Boolean(p));
}

export async function getChildren(url: string) {
  return (await getAllPages()).filter((p) => p.data.parent === url).sort(byOrder);
}

/** ¿Existe esta URL de contenido en el build actual? */
export async function hasPage(url: string) {
  return (await getAllPages()).some((p) => p.data.url === url);
}
