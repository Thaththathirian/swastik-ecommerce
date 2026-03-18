import { useState, useCallback } from "react";
import Cropper from "react-easy-crop";
import * as Dialog from "@radix-ui/react-dialog";
import * as Slider from "@radix-ui/react-slider";
import { X } from "lucide-react";
import { getCroppedImg } from "@/lib/cropImage";

interface Props {
  image: string;
  open: boolean;
  onClose: () => void;
  onCropComplete: (croppedUrl: string) => void;
}

const RATIOS = [
  { label: "Free", value: undefined },
  { label: "1:1", value: 1 },
  { label: "4:3", value: 4 / 3 },
  { label: "16:9", value: 16 / 9 },
  { label: "2:3", value: 2 / 3 },
] as const;

export default function ImageCropperModal({ image, open, onClose, onCropComplete }: Props) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState<number | undefined>(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [saving, setSaving] = useState(false);

  const onCropCompleteCallback = useCallback((_: unknown, pixels: { x: number; y: number; width: number; height: number }) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleSave = async () => {
    if (!croppedAreaPixels) return;
    setSaving(true);
    try {
      const url = await getCroppedImg(image, croppedAreaPixels);
      onCropComplete(url);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-50" />
        <Dialog.Content className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-2xl w-[700px] max-w-[95vw] max-h-[90vh] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
            <Dialog.Title className="font-semibold text-slate-800 text-sm">Crop Image</Dialog.Title>
            <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
              <X size={18} />
            </button>
          </div>

          {/* Crop Area */}
          <div className="relative bg-slate-900" style={{ height: 420 }}>
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropCompleteCallback}
            />
          </div>

          {/* Controls */}
          <div className="px-5 py-4 flex flex-col gap-4 bg-white">
            {/* Aspect Ratio Buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-slate-500 mr-1">Ratio:</span>
              {RATIOS.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => setAspect(r.value)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    aspect === r.value
                      ? "bg-orange-500 border-orange-500 text-white"
                      : "border-slate-200 text-slate-600 hover:border-orange-300"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {/* Zoom Slider */}
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-500 shrink-0">Zoom:</span>
              <Slider.Root
                className="relative flex items-center select-none touch-none flex-1 h-5"
                value={[zoom]}
                min={1}
                max={3}
                step={0.1}
                onValueChange={([v]) => setZoom(v)}
              >
                <Slider.Track className="bg-slate-200 relative grow rounded-full h-1">
                  <Slider.Range className="absolute bg-orange-500 rounded-full h-full" />
                </Slider.Track>
                <Slider.Thumb className="block w-4 h-4 bg-white rounded-full border-2 border-orange-500 shadow focus:outline-none" />
              </Slider.Root>
              <span className="text-xs text-slate-400 w-8 text-right">{zoom.toFixed(1)}x</span>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-sm rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-1.5 text-sm rounded-md bg-orange-500 text-white font-semibold hover:bg-orange-600 transition-colors disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
