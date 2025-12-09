// File: client/src/components/CommentItem.jsx

const CommentItem = ({ comment }) => {
    // ...
    return (
        <div>
            {/* ... Data Komentar dan User ... */}

            <p>{comment.content}</p>

            {/* Tampilkan Lampiran jika ada URL */}
            {comment.attachmentUrl && (
                <div style={{ marginTop: '10px' }}>
                    <strong>Lampiran: </strong>
                    
                    {/* Logika Tampilan (Contoh Sederhana) */}
                    {comment.attachmentType === 'image' ? (
                        <img 
                            src={comment.attachmentUrl} 
                            alt="Attachment" 
                            style={{ maxWidth: '200px', display: 'block' }} 
                        />
                    ) : (
                        // Link untuk download file lain (PDF, DOC, dll.)
                        <a 
                            href={comment.attachmentUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                        >
                            Lihat/Unduh File
                        </a>
                    )}
                </div>
            )}
        </div>
    );
};