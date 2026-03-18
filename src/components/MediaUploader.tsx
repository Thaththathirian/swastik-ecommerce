import { useState, useEffect, useRef, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Upload, Loader2, ImageIcon, Star, Crop, Trash2, GripHorizontal, Video } from "lucide-react";
import ImageCropperModal from "./ImageCropperModal";

/* ── Types ─────────────────────────────────────────────────────────────── */
export interface ProductMedia {
  id: string;
  url: string;
  originalUrl: string;
  type: "image" | "video";
  isMain: boolean;
  isThumbnail: boolean;
  alt?: string;
}

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  url: string;
  status: "uploading" | "ready" | "cancelled";
}

interface CropQueueItem {
  id: string;
  file: File;
  originalUrl: string;
}

/* ── Props ──────────────────────────────────────────────────────────────── */
interface MediaUploaderProps {
  media: ProductMedia[];
  onChange: (media: ProductMedia[]) => void;
}

/* ── Simulate Upload ────────────────────────────────────────────────────── */
function simulateUpload(id: string, setUploading: React.Dispatch<React.SetStateAction<UploadingFile[]>>) {
  const interval = setInterval(() => {
    setUploading((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        const next = f.progress + Math.random() * 10 + 5;
        if (next >= 95) {
          clearInterval(interval);
          return { ...f, progress: 100, status: "ready" as const };
        }
        return { ...f, progress: next };
      })
    );
  }, 200);
}

/* ── Sortable Media Item ─────────────────────────────────────────────────── */
function SortableMediaItem({
  item,
  uploading,
  onSetMain,
  onRemove,
  onEditCrop,
}: {
  item: ProductMedia;
  uploading: UploadingFile[];
  onSetMain: () => void;
  onRemove: () => void;
  onEditCrop: () => void;
}) {
  const uploadState = uploading.find((u) => u.id === item.id);
  const isUploading = uploadState && uploadState.status === "uploading";
  const [imgError, setImgError] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
    disabled: !!isUploading,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`relative w-32 h-32 rounded-xl overflow-hidden border-2 flex-shrink-0 ${
        item.isMain ? "border-orange-500" : "border-slate-200"
      } group ${isUploading ? "cursor-default" : "cursor-grab active:cursor-grabbing"}`}
    >
      {/* Media content */}
      {item.type === "video" ? (
        <video src={item.url} className="w-full h-full object-cover" muted />
      ) : imgError ? (
        <div className="w-full h-full bg-slate-100 flex flex-col items-center justify-center gap-1">
          <ImageIcon size={20} className="text-slate-400" />
          <span className="text-[10px] text-slate-400">Broken Image</span>
        </div>
      ) : (
        <img
          src={item.url}
          alt={item.alt || ""}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      )}

      {/* Upload progress overlay */}
      {isUploading && uploadState && (
        <div className="absolute inset-0 bg-black/60 rounded-xl z-10 flex flex-col items-center justify-center">
          <Loader2 size={22} className="animate-spin text-white mb-1" />
          <span className="text-white text-xs font-medium">{Math.round(uploadState.progress)}%</span>
          <div className="absolute bottom-0 left-0 right-0 h-1">
            <div
              className="bg-orange-500 h-1 transition-all duration-200"
              style={{ width: `${uploadState.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Hover overlay (only when not uploading) */}
      {!isUploading && (
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex flex-col">
          <div className="flex items-center justify-between p-1.5">
            {/* Drag handle (visual only — whole card is draggable) */}
            <span className="text-white/80 pointer-events-none">
              <GripHorizontal size={14} />
            </span>
            {/* Remove */}
            <button
              type="button"
              onClick={onRemove}
              onPointerDown={e => e.stopPropagation()}
              className="text-white/80 hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center gap-2">
            {/* Set main */}
            <button
              type="button"
              onClick={onSetMain}
              onPointerDown={e => e.stopPropagation()}
              title="Set as main"
              className={`p-1.5 rounded-full transition-colors ${
                item.isMain ? "bg-orange-500 text-white" : "bg-white/20 text-white hover:bg-orange-500"
              }`}
            >
              <Star size={13} />
            </button>
            {/* Edit crop (images only) */}
            {item.type === "image" && (
              <button
                type="button"
                onClick={onEditCrop}
                onPointerDown={e => e.stopPropagation()}
                title="Re-crop"
                className="p-1.5 rounded-full bg-white/20 text-white hover:bg-blue-500 transition-colors"
              >
                <Crop size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Badges */}
      {item.isMain && (
        <span className="absolute top-1 left-1 z-20 bg-orange-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
          MAIN
        </span>
      )}
      {item.type === "video" && (
        <span className="absolute bottom-1 right-1 z-20 bg-black/60 text-white rounded p-0.5">
          <Video size={10} />
        </span>
      )}
    </div>
  );
}

/* ── MediaUploader ──────────────────────────────────────────────────────── */
export default function MediaUploader({ media, onChange }: MediaUploaderProps) {
  const [uploading, setUploading] = useState<UploadingFile[]>([]);
  const [cropQueue, setCropQueue] = useState<CropQueueItem[]>([]);
  const [currentCropping, setCurrentCropping] = useState<CropQueueItem | null>(null);
  const [editingMedia, setEditingMedia] = useState<ProductMedia | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  /* Process crop queue */
  useEffect(() => {
    if (cropQueue.length > 0 && !currentCropping) {
      setCurrentCropping(cropQueue[0]);
    }
  }, [cropQueue, currentCropping]);

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const arr = Array.from(files);
      const images: CropQueueItem[] = [];

      arr.forEach((file) => {
        const id = crypto.randomUUID();
        const originalUrl = URL.createObjectURL(file);

        if (file.type.startsWith("video")) {
          // Videos: skip crop, add directly
          const newMedia: ProductMedia = {
            id,
            url: originalUrl,
            originalUrl,
            type: "video",
            isMain: media.length === 0 && images.length === 0,
            isThumbnail: false,
          };
          onChange([...media, newMedia]);

          // Start simulated upload
          setUploading((prev) => [
            ...prev,
            { id, file, progress: 0, url: originalUrl, status: "uploading" },
          ]);
          simulateUpload(id, setUploading);
        } else {
          // Images: add to crop queue
          images.push({ id, file, originalUrl });
          setUploading((prev) => [
            ...prev,
            { id, file, progress: 0, url: originalUrl, status: "uploading" },
          ]);
        }
      });

      if (images.length > 0) {
        setCropQueue((prev) => [...prev, ...images]);
      }
    },
    [media, onChange]
  );

  const onCropComplete = useCallback(
    (croppedUrl: string) => {
      if (!currentCropping) return;

      const newMedia: ProductMedia = {
        id: currentCropping.id,
        url: croppedUrl,
        originalUrl: currentCropping.originalUrl,
        type: "image",
        isMain: media.length === 0,
        isThumbnail: false,
      };

      onChange([...media, newMedia]);
      simulateUpload(currentCropping.id, setUploading);

      // Move to next in queue
      setCropQueue((prev) => prev.slice(1));
      setCurrentCropping(null);
    },
    [currentCropping, media, onChange]
  );

  const onCropSkip = useCallback(() => {
    if (!currentCropping) return;
    // Cancel the upload for skipped item
    setUploading((prev) => prev.filter((u) => u.id !== currentCropping.id));
    URL.revokeObjectURL(currentCropping.originalUrl);
    setCropQueue((prev) => prev.slice(1));
    setCurrentCropping(null);
  }, [currentCropping]);

  const onEditCropComplete = useCallback(
    (croppedUrl: string) => {
      if (!editingMedia) return;
      onChange(media.map((m) => (m.id === editingMedia.id ? { ...m, url: croppedUrl } : m)));
      setEditingMedia(null);
    },
    [editingMedia, media, onChange]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = media.findIndex((m) => m.id === active.id);
      const newIndex = media.findIndex((m) => m.id === over.id);
      onChange(arrayMove(media, oldIndex, newIndex));
    }
  };

  const setMain = (id: string) => {
    onChange(media.map((m) => ({ ...m, isMain: m.id === id })));
  };

  const removeMedia = (id: string) => {
    setUploading((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: "cancelled" as const } : u))
    );
    onChange(media.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-2">
      {/* Single inline grid: upload tile + media tiles */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={media.map((m) => m.id)} strategy={horizontalListSortingStrategy}>
          <div
            className="flex flex-wrap gap-3"
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
          >
            {/* Upload tile — same size as image thumbnails */}
            <div
              onClick={() => inputRef.current?.click()}
              className={`w-32 h-32 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors flex-shrink-0 ${
                dragOver ? "border-orange-400 bg-orange-50" : "border-slate-300 bg-slate-50 hover:border-orange-400 hover:bg-orange-50/40"
              }`}
            >
              <Upload size={20} className="text-slate-400" />
              <p className="text-[10px] text-slate-400 text-center leading-tight px-1">Click or<br/>drag & drop</p>
              <input
                ref={inputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && handleFiles(e.target.files)}
              />
            </div>

            {/* Uploaded media tiles */}
            {media.map((item) => (
              <SortableMediaItem
                key={item.id}
                item={item}
                uploading={uploading}
                onSetMain={() => setMain(item.id)}
                onRemove={() => removeMedia(item.id)}
                onEditCrop={() => setEditingMedia(item)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* Crop Modal for queue */}
      {currentCropping && (
        <ImageCropperModal
          image={currentCropping.originalUrl}
          open={true}
          onClose={onCropSkip}
          onCropComplete={onCropComplete}
        />
      )}

      {/* Edit/Re-crop Modal */}
      {editingMedia && (
        <ImageCropperModal
          image={editingMedia.originalUrl}
          open={true}
          onClose={() => setEditingMedia(null)}
          onCropComplete={onEditCropComplete}
        />
      )}
    </div>
  );
}
