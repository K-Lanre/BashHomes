import { ArrowLeft, ArrowRight, Expand, Images, Pause, Play, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

type Photo = { image: string; alt: string };

export type GalleryCategory = {
  id: string;
  title: string;
  description: string;
  photos: readonly [Photo, ...Photo[]];
};

const PHOTO_DURATION_MS = 5000;
const THUMBNAIL_COUNT = 3;

function categoryFromHash(categories: readonly GalleryCategory[]) {
  const id = window.location.hash.slice(1) || 'all';
  if (id === 'all' || categories.some((category) => category.id === id)) return id;
}

export function RoomGallery({ categories, header }: { categories: readonly GalleryCategory[]; header: ReactNode }) {
  const [selection, setSelection] = useState(() => ({ categoryId: categoryFromHash(categories) ?? 'all', photoIndex: 0 }));
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const { categoryId, photoIndex } = selection;
  const visibleCategories = categoryId === 'all' ? categories : categories.filter((category) => category.id === categoryId);
  const photos = visibleCategories.flatMap((category) => category.photos.map((photo) => ({ ...photo, category })));
  const photo = photos[photoIndex];
  const { category } = photo;
  const thumbnailStart = Math.max(0, Math.min(photoIndex - 1, photos.length - THUMBNAIL_COUNT));
  const thumbnails = photos.slice(thumbnailStart, thumbnailStart + THUMBNAIL_COUNT);

  useEffect(() => {
    function syncCategory() {
      const id = categoryFromHash(categories);
      if (id !== undefined) setSelection({ categoryId: id, photoIndex: 0 });
    }

    window.addEventListener('hashchange', syncCategory);
    return () => window.removeEventListener('hashchange', syncCategory);
  }, [categories]);

  useEffect(() => {
    const syncVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => document.removeEventListener('visibilitychange', syncVisibility);
  }, []);

  useEffect(() => {
    if (!playing || !tabVisible || lightboxOpen) return;
    const timer = window.setTimeout(() => {
      setSelection((current) => {
        if (current !== selection) return current;
        return { ...current, photoIndex: (current.photoIndex + 1) % photos.length };
      });
    }, PHOTO_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [playing, tabVisible, lightboxOpen, selection, photos.length]);

  useEffect(() => {
    const scroller = rail.current;
    const active = scroller?.querySelector('[aria-pressed="true"]');
    if (!scroller || !active || scroller.scrollWidth <= scroller.clientWidth) return;
    const bounds = scroller.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    if (item.left < bounds.left) scroller.scrollLeft += item.left - bounds.left;
    if (item.right > bounds.right) scroller.scrollLeft += item.right - bounds.right;
  }, [categoryId]);

  function chooseCategory(id: string) {
    history.replaceState(history.state, '', '#' + id);
    setSelection({ categoryId: id, photoIndex: 0 });
  }

  function stepPhoto(direction: number) {
    setSelection((current) => ({
      ...current,
      photoIndex: (current.photoIndex + direction + photos.length) % photos.length,
    }));
  }

  function onPhotoKey(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }

  return (
    <section className="room-gallery" aria-labelledby="features-title" onFocus={(event) => {
      if (event.target instanceof HTMLButtonElement && event.target.matches(':focus-visible')) setPlaying(false);
    }}>
      {header}
      <button className="room-preview" type="button" aria-label={'Enlarge photo: ' + photo.alt} onClick={() => {
        dialog.current?.showModal();
        setLightboxOpen(true);
      }} onKeyDown={onPhotoKey}>
        <img className="room-preview-image" key={photo.image} src={photo.image} alt="" fetchPriority="high" />
        <span className="room-expand" aria-hidden="true"><Expand size={18} /></span>
      </button>

      <div className="room-rail-wrap" ref={rail}>
        <div className="room-rail" role="group" aria-label="Filter property photos">
          <button className="room-picker" type="button" aria-pressed={categoryId === 'all'} onClick={() => chooseCategory('all')}>
            <span className="room-picker-image room-picker-icon"><Images size={19} aria-hidden="true" /></span>
            <span className="room-picker-label">All</span>
          </button>
          {categories.map((item) => (
            <button className="room-picker" type="button" key={item.id} aria-pressed={item.id === categoryId} onClick={() => chooseCategory(item.id)}>
              <span className="room-picker-image"><img src={item.photos[0].image} alt="" /></span>
              <span className="room-picker-label">{item.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="room-details">
        <h1 id="features-title" tabIndex={-1}>Explore the spaces</h1>
        <h2>{category.title}</h2>
        <p>{category.description}</p>
        <p className="room-photo-count" role="status" aria-live={playing ? 'off' : 'polite'}>
          <span className="sr-only">{category.title}, </span>Photo {photoIndex + 1} of {photos.length}
        </p>
      </div>

      <div className="room-photo-bar">
        <div className="room-photo-controls" role="group" aria-label="Photo controls" onKeyDown={onPhotoKey}>
          <button className="room-step" type="button" onClick={() => setPlaying((active) => !active)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}>
            {playing ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button className="room-step" type="button" onClick={() => stepPhoto(-1)} aria-label="Previous photo"><ArrowLeft size={17} /></button>
          <div className="room-thumbs">
            {thumbnails.map((item, index) => {
              const number = thumbnailStart + index;
              return (
                <button className="room-thumb" type="button" key={item.image} aria-pressed={number === photoIndex} aria-label={'Show photo ' + (number + 1) + ': ' + item.alt} onClick={() => setSelection({ categoryId, photoIndex: number })}>
                  <img src={item.image} alt="" />
                </button>
              );
            })}
          </div>
          <button className="room-step" type="button" onClick={() => stepPhoto(1)} aria-label="Next photo"><ArrowRight size={17} /></button>
        </div>
      </div>

      <dialog className="room-lightbox" ref={dialog} aria-label="Property photo viewer" onClose={() => setLightboxOpen(false)} onKeyDown={onPhotoKey} onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="room-lightbox-content">
          <button className="room-step room-lightbox-close" type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close photo viewer"><X size={22} /></button>
          <img src={photo.image} alt={photo.alt} />
          <div className="room-lightbox-controls">
            <button className="room-step" type="button" onClick={() => stepPhoto(-1)} aria-label="Previous enlarged photo"><ArrowLeft size={19} /></button>
            <span aria-live="polite">{category.title} · {photoIndex + 1} / {photos.length}</span>
            <button className="room-step" type="button" onClick={() => stepPhoto(1)} aria-label="Next enlarged photo"><ArrowRight size={19} /></button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
