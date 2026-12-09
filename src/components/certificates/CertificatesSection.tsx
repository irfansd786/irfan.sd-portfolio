import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';
import '../../shaders/threeui.css';
import { ThreeDPaper } from '../../shaders/3d-paper/ThreeDPaper';
import { CERTIFICATES, type CertificateEntry } from '../../data/certificates';
import { CustomCursor } from '../layout/CustomCursor';
import { SectionHeading } from '../ui/SectionHeading';

export function CertificatesSection() {
  const [selectedCert, setSelectedCert] = useState<CertificateEntry | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedCert) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedCert]);

  // Native <dialog> light-dismiss fallback for browsers without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    setSelectedCert(null);
  };

  return (
    <section
      id="certificates"
      className="relative py-12 sm:min-h-svh sm:py-32 flex flex-col justify-center"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-14">
        <SectionHeading
          eyebrow="Credentials & Study"
          title="CERTIFICATIONS & LEARNING"
        />

        {/* Free-Floating Side-by-Side 3D Certificates (No Card Boxes) */}
        <div className="grid grid-cols-2 gap-3 sm:gap-8 lg:gap-12">
          {CERTIFICATES.map((cert) => (
            <div key={cert.id} className="flex flex-col">
              <div className="h-[190px] sm:h-[360px] xl:h-[500px] w-full">
                <ThreeDPaper
                  variant="certificate"
                  imageSrc={cert.imageSrc}
                  transparent
                  onTap={() => setSelectedCert(cert)}
                />
              </div>

              <button
                type="button"
                onClick={() => setSelectedCert(cert)}
                className="mt-2 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4 text-left transition-opacity hover:opacity-80"
              >
                <div>
                  <h3 className="font-display text-xs sm:text-lg font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                    {cert.title}
                  </h3>
                  <p className="mt-0.5 sm:mt-1 text-[10px] sm:text-sm text-[var(--text-secondary)]">{cert.issuer}</p>
                </div>
                <span className="shrink-0 font-mono text-[9px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[var(--accent)]">
                  {cert.date}
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Screen Interactive 3D Paper Modal on Tap */}
      <dialog
        ref={dialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby={titleId}
        onClose={handleClose}
        style={{
          maxWidth: '100vw',
          width: '100vw',
          maxHeight: '100dvh',
          height: '100dvh',
          margin: 0,
          padding: 0,
          border: 0,
        }}
        className="bg-[#08080a] text-white"
      >
        {selectedCert && (
          <div className="relative flex h-full w-full items-center justify-center bg-[#08080a] p-6 sm:p-10">
            <h1 id={titleId} className="sr-only">
              {selectedCert.title}
            </h1>

            <button
              type="button"
              onClick={handleClose}
              autoFocus
              aria-label="Close full-screen certificate"
              className="absolute right-5 top-5 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <img
              src={selectedCert.imageSrc}
              alt={selectedCert.title}
              className="max-h-[88dvh] max-w-[92vw] rounded-sm object-contain shadow-2xl select-none"
            />

            <CustomCursor manageBodyClass={false} />
          </div>
        )}
      </dialog>
    </section>
  );
}
