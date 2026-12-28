'use client';

import React, { useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Plane,
  TrainFront,
  Route,
  Building2,
  Compass,
  Navigation,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import type { ProjectDTO, ProjectLandmark } from '@/lib/types';

export type CorridorMapSubject = Pick<
  ProjectDTO,
  'name' | 'lat' | 'lng' | 'microMarket' | 'city' | 'landmarks'
>;

function LandmarkIcon({ category }: { category: ProjectLandmark['category'] }) {
  switch (category) {
    case 'airport':
      return <Plane className="h-4 w-4" />;
    case 'metro':
      return <TrainFront className="h-4 w-4" />;
    case 'highway':
      return <Route className="h-4 w-4" />;
    case 'business_hub':
      return <Building2 className="h-4 w-4" />;
    default:
      return <MapPin className="h-4 w-4" />;
  }
}

function LiveGoogleMapCanvas({
  project,
  apiKey,
  selectedLandmark,
  onSelectLandmark,
}: {
  project: CorridorMapSubject;
  apiKey: string;
  selectedLandmark: ProjectLandmark | null;
  onSelectLandmark: (lm: ProjectLandmark | null) => void;
}) {
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID';
  const [mapTypeId, setMapTypeId] = useState<'hybrid' | 'roadmap'>('hybrid');
  const [mapError, setMapError] = useState<string | null>(null);

  const center = selectedLandmark
    ? { lat: selectedLandmark.lat, lng: selectedLandmark.lng }
    : { lat: project.lat, lng: project.lng };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectLandmark(null)}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              !selectedLandmark
                ? 'border-[#151412] bg-[#151412] text-white'
                : 'border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            Focus Project Site
          </button>
          {project.landmarks.map((lm) => (
            <button
              key={lm.id}
              type="button"
              onClick={() => onSelectLandmark(lm)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                selectedLandmark?.id === lm.id
                  ? 'border-[#9a4d1f] bg-[#9a4d1f] text-white'
                  : 'border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {lm.driveTime} • {lm.name.split('(')[0].trim().slice(0, 22)}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMapTypeId((prev) => (prev === 'hybrid' ? 'roadmap' : 'hybrid'))}
          className="rounded-full border border-[var(--border-hairline)] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)]"
        >
          View: {mapTypeId === 'hybrid' ? 'Satellite Hybrid' : 'Clean Roadmap'}
        </button>
      </div>

      {mapError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{mapError}</span>
        </div>
      )}

      {/* Explicit height container required by CF2 */}
      <div className="h-[460px] w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] shadow-sm">
        <APIProvider
          apiKey={apiKey}
          libraries={['marker']}
          language="en"
          region="IN"
          onError={() =>
            setMapError(
              'Interactive map tiles could not be loaded right now. Use the directions link or landmark list to explore site connectivity.',
            )
          }
        >
          <GoogleMap
            mapId={mapId}
            defaultCenter={{ lat: project.lat, lng: project.lng }}
            center={center}
            defaultZoom={12}
            mapTypeId={mapTypeId}
            gestureHandling="greedy"
            internalUsageAttributionIds={['gmp_git_agentskills_v1']}
            className="h-full w-full"
          >
            {/* Project Site Anchor Marker */}
            <AdvancedMarker
              position={{ lat: project.lat, lng: project.lng }}
              title={`${project.name} — Site Anchor`}
              onClick={() => onSelectLandmark(null)}
            >
              <Pin background="#151412" borderColor="#ffffff" glyphColor="#F6F4EF" scale={1.35} />
            </AdvancedMarker>

            {/* Corridor Infrastructure Landmarks */}
            {project.landmarks.map((lm) => (
              <AdvancedMarker
                key={lm.id}
                position={{ lat: lm.lat, lng: lm.lng }}
                title={lm.name}
                onClick={() => onSelectLandmark(lm)}
              >
                <Pin background="#9a4d1f" borderColor="#ffffff" glyphColor="#ffffff" scale={1.0} />
              </AdvancedMarker>
            ))}

            {selectedLandmark && (
              <InfoWindow
                position={{ lat: selectedLandmark.lat, lng: selectedLandmark.lng }}
                onCloseClick={() => onSelectLandmark(null)}
              >
                <div className="max-w-[230px] p-1 text-xs text-[#151412]">
                  <p className="font-semibold">{selectedLandmark.name}</p>
                  <p className="mt-0.5 text-[#57534E]">
                    {selectedLandmark.driveTime} • {selectedLandmark.distanceKm} km from site
                  </p>
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
}

export function GoogleMapsCorridor({
  project,
  onLandmarkClick,
}: {
  project: CorridorMapSubject;
  onLandmarkClick?: (landmarkId: string) => void;
}) {
  const apiKey = (process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '').trim();
  const [selectedLandmark, setSelectedLandmark] = useState<ProjectLandmark | null>(null);

  const handleSelect = (lm: ProjectLandmark | null) => {
    setSelectedLandmark(lm);
    if (lm && onLandmarkClick) {
      onLandmarkClick(lm.id);
    }
  };

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${project.lat},${project.lng}`;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-8">
        {apiKey ? (
          <LiveGoogleMapCanvas
            project={project}
            apiKey={apiKey}
            selectedLandmark={selectedLandmark}
            onSelectLandmark={handleSelect}
          />
        ) : (
          <div className="relative flex h-[460px] flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#191B18] p-6 text-[#F6F4EF]">
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
              viewBox="0 0 800 460"
              preserveAspectRatio="xMidYMid slice"
            >
              <circle cx="400" cy="230" r="85" fill="none" stroke="#EAE6DE" strokeDasharray="4 6" />
              <circle cx="400" cy="230" r="170" fill="none" stroke="#EAE6DE" strokeDasharray="4 6" />
              <circle cx="400" cy="230" r="260" fill="none" stroke="#EAE6DE" strokeDasharray="2 8" />
              <line x1="0" y1="230" x2="800" y2="230" stroke="#EAE6DE" strokeOpacity="0.25" />
              <line x1="400" y1="0" x2="400" y2="460" stroke="#EAE6DE" strokeOpacity="0.25" />
            </svg>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D6D3CD]">
                  Site Corridor Overview
                </p>
                <h3 className="mt-1 font-serif text-2xl text-white">
                  {project.microMarket}, {project.city}
                </h3>
              </div>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-[#151412] hover:bg-[#EAE6DE] transition"
              >
                <Navigation className="h-3.5 w-3.5" />
                Open in Google Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="relative z-10 my-auto grid gap-2.5 sm:grid-cols-2">
              {project.landmarks.map((lm) => {
                const isSelected = selectedLandmark?.id === lm.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => handleSelect(lm)}
                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-white bg-white/15'
                        : 'border-white/15 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#F6F4EF]">
                      <LandmarkIcon category={lm.category} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{lm.name}</p>
                      <p className="mt-0.5 font-mono text-xs text-[#D6D3CD]">
                        {lm.driveTime} • {lm.distanceKm} km
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Corridor Connectivity Sidebar */}
      <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-5 lg:col-span-4">
        <div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
              Infrastructure Corridor
            </span>
            <Compass className="h-4 w-4 text-[var(--ink-muted)]" />
          </div>
          <h3 className="mt-1.5 font-serif text-2xl text-[var(--ink-primary)]">
            Key Connectivity &amp; Growth Drivers
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Click any landmark to focus its corridor distance from{' '}
            <span className="font-medium text-[var(--ink-primary)]">{project.name}</span>.
          </p>

          <ul className="mt-5 space-y-2.5">
            {project.landmarks.map((lm) => {
              const active = selectedLandmark?.id === lm.id;
              return (
                <li key={lm.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(lm)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition ${
                      active
                        ? 'border-[#151412] bg-[#F6F4EF]'
                        : 'border-[var(--border-hairline)] bg-white hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-primary)]">
                        <LandmarkIcon category={lm.category} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">
                          {lm.name}
                        </p>
                        <p className="text-xs text-[var(--ink-muted)]">{lm.distanceKm} km</p>
                      </div>
                    </div>
                    <span className="ml-2 shrink-0 rounded-full bg-[#151412] px-2.5 py-1 font-mono text-[11px] font-medium text-white">
                      {lm.driveTime}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-5 border-t border-[var(--border-hairline)] pt-4 flex items-center justify-between text-xs text-[var(--ink-muted)]">
          <span className="font-mono">
            {project.lat.toFixed(4)}° N, {project.lng.toFixed(4)}° E
          </span>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[var(--ink-primary)] hover:underline"
          >
            Site Directions <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
