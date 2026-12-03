import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Radio,
  Film,
  Plus,
  Video,
  MonitorUp,
  Heart,
  X,
  Users,
  Upload,
  Sparkles,
  StopCircle,
  Gamepad2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { pageHead } from "@/lib/head";
import {
  activeStreamsQuery,
  clipsQuery,
  recordSwipe,
  startStream,
  stopStream,
  uploadClip,
  type StreamItem,
} from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_app/live")({
  head: () => pageHead("Эфиры и Клипы — SquadLink", "Смотри стримы игроков, делись хайлайтами и находи тиммейтов."),
  component: LiveAndClipsPage,
});

function LiveAndClipsPage() {
  const { userId } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<"streams" | "clips">("streams");
  const [showGoLiveModal, setShowGoLiveModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Состояние активного собственного стрима
  const [myActiveStream, setMyActiveStream] = useState<StreamItem | null>(null);
  const [localMediaStream, setLocalMediaStream] = useState<MediaStream | null>(null);
  const [watchingStream, setWatchingStream] = useState<StreamItem | null>(null);

  const streams = useQuery(activeStreamsQuery());
  const clips = useQuery(clipsQuery());

  // Обработка кнопки "Team Up" прямо со стрима или клипа
  const handleTeamUp = async (targetUserId: string, nickname?: string) => {
    if (targetUserId === userId) {
      toast.info("Это ваш собственный профиль");
      return;
    }
    try {
      const matchId = await recordSwipe(userId, targetUserId, "team_up");
      if (matchId) {
        toast.success(`Мэтч с ${nickname || "игроком"}! Открываем чат...`);
        await navigate({ to: "/chat/$matchId", params: { matchId } });
      } else {
        toast.success(`Запрос Team Up отправлен ${nickname || "игроку"}!`);
      }
    } catch {
      toast.error("Не удалось отправить запрос");
    }
  };

  // Остановка собственного стрима
  const handleStopStream = async () => {
    if (localMediaStream) {
      localMediaStream.getTracks().forEach((track) => track.stop());
      setLocalMediaStream(null);
    }
    if (myActiveStream) {
      try {
        await stopStream(myActiveStream.id);
        toast.success("Эфир завершён");
      } catch {
        toast.error("Ошибка при завершении эфира");
      }
      setMyActiveStream(null);
      void queryClient.invalidateQueries({ queryKey: ["active-streams"] });
    }
  };

  useEffect(() => {
    return () => {
      if (localMediaStream) {
        localMediaStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [localMediaStream]);

  return (
    <main className="mx-auto max-w-md px-4 pt-5 pb-28">
      {/* Верхняя шапка */}
      <header className="mb-5 flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-neon">ЭФИРЫ & КЛИПЫ</h1>
          <p className="text-xs text-muted-foreground">Стримы игроков и лучшие моменты</p>
        </div>

        <div className="flex items-center gap-2">
          {tab === "streams" ? (
            <Button
              size="sm"
              onClick={() => setShowGoLiveModal(true)}
              className="bg-neon-pink text-white shadow-[0_0_16px_var(--neon-pink)] hover:bg-neon-pink/90"
            >
              <Radio className="mr-1.5 size-4 animate-pulse" />
              В эфир
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => setShowUploadModal(true)}
              className="bg-primary text-primary-foreground shadow-[0_0_16px_var(--primary)]"
            >
              <Plus className="mr-1 size-4" />
              Клип
            </Button>
          )}
        </div>
      </header>

      {/* Переключатель вкладок Стримы / Клипы */}
      <div className="cyber-glass mb-5 grid grid-cols-2 rounded-xl p-1">
        <button
          onClick={() => setTab("streams")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 font-display text-xs font-bold uppercase tracking-wider transition-all ${
            tab === "streams"
              ? "bg-neon-pink text-white shadow-[0_0_14px_var(--neon-pink)]"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Radio className="size-4" />
          Прямые эфиры
          {streams.data && streams.data.length > 0 && (
            <span className="rounded-full bg-black/30 px-1.5 py-0.5 text-[10px]">
              {streams.data.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setTab("clips")}
          className={`flex items-center justify-center gap-2 rounded-lg py-2 font-display text-xs font-bold uppercase tracking-wider transition-all ${
            tab === "clips"
              ? "bg-primary text-primary-foreground shadow-[0_0_14px_var(--primary)]"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Film className="size-4" />
          Игровые клипы
        </button>
      </div>

      {/* Панель активного собственного эфира (если пользователь сейчас стримит) */}
      {myActiveStream && (
        <div className="cyber-card mb-6 overflow-hidden rounded-2xl border-neon-pink/60">
          <div className="relative aspect-video bg-black">
            <LocalVideoPreview stream={localMediaStream} />
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <Badge className="animate-live-pulse border-none bg-neon-pink font-display text-xs font-bold text-white">
                ● ВЫ В ЭФИРЕ
              </Badge>
              {myActiveStream.game_tag && (
                <Badge variant="secondary" className="cyber-glass text-xs">
                  {myActiveStream.game_tag}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between p-3.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{myActiveStream.title}</p>
              <p className="text-xs text-muted-foreground">Комната: {myActiveStream.room_name}</p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => void handleStopStream()}>
              <StopCircle className="mr-1.5 size-4" />
              Завершить
            </Button>
          </div>
        </div>
      )}

      {/* ВКЛАДКА 1: ПРЯМЫЕ ЭФИРЫ */}
      {tab === "streams" && (
        <div className="space-y-4">
          {streams.isLoading ? (
            <div className="h-52 animate-pulse rounded-2xl bg-card/60" />
          ) : streams.data && streams.data.length > 0 ? (
            streams.data.map((item) => (
              <div
                key={item.id}
                onClick={() => setWatchingStream(item)}
                className="cyber-card group cursor-pointer overflow-hidden rounded-2xl"
              >
                <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-secondary via-background to-accent">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <div className="flex size-14 items-center justify-center rounded-full bg-neon-pink/20 text-neon-pink ring-2 ring-neon-pink/50 transition-transform group-hover:scale-110">
                      <Radio className="size-7 animate-pulse" />
                    </div>
                    <span className="font-display text-xs uppercase tracking-widest text-primary">
                      Нажмите, чтобы войти в эфир
                    </span>
                  </div>

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <Badge className="animate-live-pulse border-none bg-neon-pink font-display text-[11px] font-bold text-white">
                      LIVE
                    </Badge>
                    <span className="cyber-glass flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">
                      <Users className="size-3 text-primary" />
                      {item.viewers_count || 1}
                    </span>
                  </div>

                  {item.game_tag && (
                    <Badge className="cyber-glass absolute bottom-3 left-3 border-primary/30 text-xs text-primary">
                      <Gamepad2 className="mr-1 size-3" />
                      {item.game_tag}
                    </Badge>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-foreground">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Стример:{" "}
                      <span className="font-semibold text-primary">
                        {item.author?.nickname || "Игрок SquadLink"}
                      </span>
                    </p>
                  </div>

                  {item.user_id !== userId && (
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleTeamUp(item.user_id, item.author?.nickname);
                      }}
                      className="shrink-0 bg-neon text-xs font-bold text-white shadow-glow"
                    >
                      <Users className="mr-1 size-3.5" /> Team Up
                    </Button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="cyber-card rounded-2xl p-8 text-center">
              <Radio className="mx-auto mb-3 size-10 text-muted-foreground" />
              <p className="font-display text-sm font-bold">Сейчас нет активных эфиров</p>
              <p className="mt-1 text-xs text-muted-foreground">Будьте первым, кто выйдет в эфир!</p>
            </div>
          )}
        </div>
      )}

      {/* ВКЛАДКА 2: ИГРОВЫЕ КЛИПЫ */}
      {tab === "clips" && (
        <div className="space-y-4">
          {clips.isLoading ? (
            <div className="h-52 animate-pulse rounded-2xl bg-card/60" />
          ) : clips.data && clips.data.length > 0 ? (
            clips.data.map((clip) => (
              <div key={clip.id} className="cyber-card overflow-hidden rounded-2xl">
                <div className="relative aspect-video bg-black">
                  <video
                    src={clip.video_url}
                    controls
                    playsInline
                    className="h-full w-full object-contain"
                    preload="metadata"
                  />
                  {clip.game_tag && (
                    <Badge className="cyber-glass absolute top-3 left-3 border-primary/30 text-xs text-primary">
                      <Gamepad2 className="mr-1 size-3" />
                      {clip.game_tag}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold">{clip.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Автор: {clip.author?.nickname || "Игрок SquadLink"}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="flex items-center gap-1 text-xs text-neon-pink">
                      <Heart className="size-4" /> {clip.likes_count || 0}
                    </span>
                    {clip.user_id !== userId && (
                      <Button
                        size="sm"
                        onClick={() => void handleTeamUp(clip.user_id, clip.author?.nickname)}
                        className="bg-neon text-xs font-bold text-white shadow-glow"
                      >
                        Team Up
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="cyber-card rounded-2xl p-8 text-center">
              <Film className="mx-auto mb-3 size-10 text-muted-foreground" />
              <p className="font-display text-sm font-bold">Клипов пока нет</p>
              <p className="mt-1 text-xs text-muted-foreground">Загрузите свой лучший игровой момент!</p>
            </div>
          )}
        </div>
      )}

      {/* Модальное окно запуска эфира */}
      {showGoLiveModal && (
        <GoLiveModal
          userId={userId}
          onClose={() => setShowGoLiveModal(false)}
          onStarted={(stream, media) => {
            setMyActiveStream(stream);
            setLocalMediaStream(media);
            setShowGoLiveModal(false);
            void queryClient.invalidateQueries({ queryKey: ["active-streams"] });
          }}
        />
      )}

      {/* Модальное окно загрузки клипа */}
      {showUploadModal && (
        <UploadClipModal
          userId={userId}
          onClose={() => setShowUploadModal(false)}
          onUploaded={() => {
            setShowUploadModal(false);
            void queryClient.invalidateQueries({ queryKey: ["clips"] });
          }}
        />
      )}

      {/* Модальное окно просмотра стрима */}
      {watchingStream && (
        <WatchStreamModal stream={watchingStream} onClose={() => setWatchingStream(null)} />
      )}
    </main>
  );
}

function LocalVideoPreview({ stream }: { stream: MediaStream | null }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = stream;
    if (stream) void video.play().catch(() => undefined);
    return () => {
      video.srcObject = null;
    };
  }, [stream]);

  return <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-contain" />;
}

function GoLiveModal({
  userId,
  onClose,
  onStarted,
}: {
  userId: string;
  onClose: () => void;
  onStarted: (stream: StreamItem, media: MediaStream) => void;
}) {
  const [title, setTitle] = useState("");
  const [gameTag, setGameTag] = useState("");
  const [busy, setBusy] = useState(false);
  const [media, setMedia] = useState<MediaStream | null>(null);
  const [mode, setMode] = useState<"camera" | "screen">("camera");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = media;
      if (media) void videoRef.current.play().catch(() => undefined);
    }
  }, [media]);

  useEffect(() => {
    return () => media?.getTracks().forEach((track) => track.stop());
  }, [media]);

  const beginCapture = async (captureMode: "camera" | "screen") => {
    try {
      const captured = captureMode === "screen"
        ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
        : await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setMedia(captured);
      setMode(captureMode);
      const videoTrack = captured.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.addEventListener("ended", () => {
          captured.getTracks().forEach((track) => track.stop());
          setMedia(null);
        }, { once: true });
      }
    } catch {
      toast.error("Не удалось получить доступ к камере или экрану");
    }
  };

  const start = async () => {
    if (!media) {
      toast.error("Сначала выберите камеру или экран");
      return;
    }
    setBusy(true);
    try {
      const stream = await startStream(userId, title, gameTag);
      onStarted(stream, media);
      setMedia(null);
    } catch {
      toast.error("Не удалось начать эфир");
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    media?.getTracks().forEach((track) => track.stop());
    setMedia(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true">
      <div className="cyber-card w-full max-w-md space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Начать эфир</h2>
          <Button variant="ghost" size="icon" onClick={close} aria-label="Закрыть"><X /></Button>
        </div>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название эфира" maxLength={100} />
        <Input value={gameTag} onChange={(e) => setGameTag(e.target.value)} placeholder="Игра (необязательно)" maxLength={50} />
        <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
          <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-contain" />
          {!media && <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">Выберите источник видео</div>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant={mode === "camera" ? "default" : "outline"} onClick={() => void beginCapture("camera")}>
            <Video className="mr-2 size-4" /> Камера
          </Button>
          <Button variant={mode === "screen" ? "default" : "outline"} onClick={() => void beginCapture("screen")}>
            <MonitorUp className="mr-2 size-4" /> Экран
          </Button>
        </div>
        <Button className="w-full bg-neon-pink text-white" disabled={busy || !media} onClick={() => void start()}>
          <Radio className="mr-2 size-4" /> {busy ? "Запуск..." : "Начать эфир"}
        </Button>
      </div>
    </div>
  );
}

function UploadClipModal({
  userId,
  onClose,
  onUploaded,
}: {
  userId: string;
  onClose: () => void;
  onUploaded: () => void;
}) {
  const [title, setTitle] = useState("");
  const [gameTag, setGameTag] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!file) {
      toast.error("Выберите видеофайл");
      return;
    }
    if (!title.trim()) {
      toast.error("Укажите название клипа");
      return;
    }
    setBusy(true);
    try {
      await uploadClip(userId, file, title, gameTag);
      toast.success("Клип загружен");
      onUploaded();
    } catch {
      toast.error("Не удалось загрузить клип");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true">
      <div className="cyber-card w-full max-w-md space-y-4 rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Загрузить клип</h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Закрыть"><X /></Button>
        </div>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название клипа" maxLength={100} />
        <Input value={gameTag} onChange={(e) => setGameTag(e.target.value)} placeholder="Игра (необязательно)" maxLength={50} />
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          <Upload className="size-5" />
          <span className="truncate">{file?.name ?? "Выберите видеофайл"}</span>
          <input
            type="file"
            accept="video/*"
            className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <Button className="w-full" disabled={busy || !file} onClick={() => void submit()}>
          <Upload className="mr-2 size-4" /> {busy ? "Загрузка..." : "Загрузить клип"}
        </Button>
      </div>
    </div>
  );
}

function WatchStreamModal({ stream, onClose }: { stream: StreamItem; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true">
      <div className="cyber-card w-full max-w-3xl overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between p-4">
          <div className="min-w-0">
            <h2 className="truncate font-display font-bold">{stream.title}</h2>
            <p className="text-xs text-muted-foreground">{stream.author?.nickname || "Игрок SquadLink"} · {stream.room_name}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Закрыть"><X /></Button>
        </div>
        <div className="flex aspect-video items-center justify-center bg-black p-6 text-center">
          <div>
            <Radio className="mx-auto mb-3 size-12 animate-pulse text-neon-pink" />
            <p className="font-display font-bold">Эфир создан в комнате {stream.room_name}</p>
            <p className="mt-2 text-sm text-muted-foreground">Для передачи видео между пользователями требуется подключённый WebRTC-сигналинг-сервер.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
