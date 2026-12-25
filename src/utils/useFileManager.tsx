import { useNotification } from "@/components/Notification";
import { ChangeEvent, useEffect } from "react";
import { fileExtensions } from "./utils";
import { FileText, X } from "lucide-react";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import Image from "next/image";
import { useAppStore } from "@/stores/appStore";

export default function useFileManager([stateFiles, setFiles]: uStat<
  UserFileData[]
>) {
  const notification = useNotification();

  function handleInput(ev: ChangeEvent<HTMLInputElement, HTMLInputElement>) {
    const files = Array.from((ev.target as HTMLInputElement).files as FileList);
    // Cleared so that picking the same file again still fires `change`.
    ev.target.value = "";
    if (!files?.length) return;
    handleFiles(files);
  }

  function handleFiles(files: File[]) {
    if (stateFiles.length >= 3) {
      notification("fileLimitExceeded", {
        language: true,
        type: "error",
      });
      return;
    }

    const remainingSlots = 3 - stateFiles.length;
    if (files.length > remainingSlots) {
      notification("fileLimitExceeded", {
        language: true,
        type: "error",
      });
    }
    files = files.slice(0, remainingSlots);
    files.forEach((file) => {
      if(file.size > 4096e+3) return notification("fileLimitExceeded", {
        type: "error",
        language: true,
      });
      const isImage = file.type.startsWith("image/");
      const name = file.name;
      const isPlainTextFallback =
        file.type === "" || file.type.startsWith("text/");
      if (!fileExtensions.includes(name.split(".").at(-1)!.toLowerCase()) && !isPlainTextFallback) {
        notification("unsupportedFileType", {
          language: true,
          type: "error",
        });
        return;
      }
      const type = file.type || "text/plain";
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (!result || typeof result !== "string") return;
        const content = result.split(",")[1];
        // The same name or the same contents counts as the same file.
        const isSame = (f: UserFileData) =>
          f.filename == name || f.maindata.content === content;
        if (stateFiles.some(isSame)) {
          notification("fileAlreadyAdded", { language: true, type: "error" });
          return;
        }
        const fileData: UserFileData = {
          maindata: {
            file: file,
            type: type,
            content: content,
          },
          filename: name,
          isImage: isImage,
          wholeData: result,
        };
        // Functional form: several files finish reading before the next render.
        setFiles((current) =>
          current.length >= 3 || current.some(isSame)
            ? current
            : [...current, fileData],
        );
      };
      reader.onerror = () => {
        notification("errorReading", {
          language: true,
          type: "error",
        });
      };
      reader.readAsDataURL(file);
    });
  }
  function FilePreview() {
    return (
      <div className="file-preview-mini">
        {stateFiles.map((file) => {
          return (
            <p
              className={`file ${file.isImage ? "image" : "other"}`}
              key={file.filename}
            >
              {file.isImage ? (
                <Image
                  src={file.wholeData}
                  alt="File"
                  width={50}
                  height={50}
                  className="file-upload-img"
                  unoptimized
                />
              ) : (
                <code className="sanatan-symbol center-flex">
                  <FileText />
                </code>
              )}
              {formatName(file.filename)}
              <X
                className="sanatan-symbol"
                onClick={() => removeFile(file.filename)}
              />
            </p>
          );
        })}
      </div>
    );
  }

  function removeFile(name: string) {
    setFiles((current) => current.filter((file) => file.filename !== name));
    notification("successfullyRemoved", {
      language: true,
      type: "success",
    });
  }

  return { handleInput, FilePreview };
}

function formatName(name: string) {
  if (name.length > 10) return name.slice(0, 7) + "...";
  return name;
}

export function useStartRecording(
  setMessage: (val: string) => void,
) {
  const locale = useAppStore((s) => s.language);
  const {
    browserSupportsSpeechRecognition,
    listening,
    transcript,
    resetTranscript,
  } = useSpeechRecognition();
  useEffect(() => {
    setMessage(transcript);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);
  return {
    supported: browserSupportsSpeechRecognition,
    listening,
    transcript,
    start: async function () {
      resetTranscript();
      void this.stop();
      await SpeechRecognition.startListening({ language: locale === "en" ? "en-IN" : "hi-IN" });
    },
    stop: SpeechRecognition.stopListening,
    toggle: listening
      ? SpeechRecognition.stopListening
      : SpeechRecognition.startListening,
  };
}
