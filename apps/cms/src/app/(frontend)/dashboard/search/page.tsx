import { Topbar } from '../_components/Topbar';
import { SearchClient } from './SearchClient';

export const metadata = { title: 'Search · PRISM' };

export default function SearchPage() {
  return (
    <>
      <Topbar crumbs={[{ label: 'Search' }]} title="Semantic Search" />
      <div className="dash-content fade-in">
        <div className="ai-banner" style={{ marginBottom: 18 }}>
          <div className="ai-banner__dot" />
          <div className="ai-banner__text">
            Search uses <strong>AI embeddings</strong> to find content by meaning, not just keywords.
          </div>
        </div>
        <SearchClient />
      </div>
    </>
  );
}
