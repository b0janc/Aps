// File: client/src/components/CommentForm.jsx
import React, { useState } from 'react';
import api from '../configs/api'; // Pastikan ini adalah instance axios Anda

const CommentForm = ({ taskId, onCommentAdded }) => {
    const [content, setContent] = useState('');
    const [file, setFile] = useState(null); // State untuk file
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const formData = new FormData();
        formData.append('taskId', taskId);
        formData.append('content', content);
        
        // Tambahkan file ke FormData jika ada
        if (file) {
            // 'file' adalah nama field yang harus sesuai dengan Multer di backend
            formData.append('file', file); 
        }

        try {
            const response = await api.post('/comments', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data', // Wajib untuk file
                },
            });
            
            // ... (Logika sukses, reset form)
            setContent('');
            setFile(null);
            onCommentAdded(response.data.comment);
            
        } catch (error) {
            console.error("Failed to add comment:", error);
            // ... (Tampilkan toast error)
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Tambahkan komentar..."
            />
            
            {/* Input File */}
            <input 
                type="file" 
                onChange={(e) => setFile(e.target.files[0])}
            />

            <button type="submit" disabled={isLoading}>
                {isLoading ? 'Mengirim...' : 'Kirim'}
            </button>
        </form>
    );
};
export default CommentForm;