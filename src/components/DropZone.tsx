import { useRef, useState, DragEvent, ChangeEvent } from 'react';

interface DropZoneProps {
    file: File | null;
    preview: string | null;
    onFileSelect: (file: File) => void;
    onFileRemove: () => void;
}

export default function DropZone({ file, preview, onFileSelect, onFileRemove }: DropZoneProps) {
    const [isDragActive, setIsDragActive] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);

        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && droppedFile.type.startsWith('image/')) {
            onFileSelect(droppedFile);
        }
    };

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile && selectedFile.type.startsWith('image/')) {
            onFileSelect(selectedFile);
        }
    };

    const handleClick = () => {
        if (!file) {
            inputRef.current?.click();
        }
    };

    return (
        <div
            id="dropzone"
            className={`dropzone ${isDragActive ? 'dropzone--active' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleClick}
        >
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="dropzone__input"
                onChange={handleInputChange}
            />

            {file && preview ? (
                <div className="dropzone__preview">
                    <img src={preview} alt="Screenshot preview" className="dropzone__preview-img" />
                    <button
                        className="dropzone__remove-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onFileRemove();
                        }}
                        title="Remove image"
                    >
                        ✕
                    </button>
                    <div className="dropzone__preview-name">{file.name}</div>
                </div>
            ) : (
                <>
                    <div className="dropzone__icon">📸</div>
                    <div className="dropzone__text">Drag and Drop your screenshot here</div>
                    <div className="dropzone__subtext">or click to browse · PNG, JPG, GIF supported</div>
                </>
            )}
        </div>
    );
}
