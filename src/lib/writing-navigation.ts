export function uniqueRecommendations<T extends { slug: string }>(current: string, neighbors: { older?: { slug: string } | null; newer?: { slug: string } | null }, recommendations: T[], limit = 4): T[] {
	const seen = new Set([current, neighbors.older?.slug, neighbors.newer?.slug]);
	return recommendations.filter(entry => {
		if (!entry.slug || seen.has(entry.slug)) return false;
		seen.add(entry.slug);
		return true;
	}).slice(0, limit);
}
