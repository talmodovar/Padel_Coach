
/**
 * Service pour interagir avec l'API Google Drive
 */

const GOOGLE_DRIVE_API_URL = 'https://www.googleapis.com/drive/v3';
const UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';

export const googleDriveService = {
    // Lister les fichiers de backup
    listFiles: async (accessToken) => {
        try {
            const query = encodeURIComponent("name = 'padel-coach-backup.json' and trashed = false");
            const response = await fetch(
                `${GOOGLE_DRIVE_API_URL}/files?q=${query}&fields=files(id, name, createdTime, size)`,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );
            if (!response.ok) throw new Error('Failed to list files');
            const data = await response.json();
            return data.files;
        } catch (error) {
            console.error('Error listing drive files:', error);
            throw error;
        }
    },

    // Télécharger un fichier
    downloadFile: async (fileId, accessToken) => {
        try {
            const response = await fetch(
                `${GOOGLE_DRIVE_API_URL}/files/${fileId}?alt=media`,
                {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );
            if (!response.ok) throw new Error('Failed to download file');
            return await response.json();
        } catch (error) {
            console.error('Error downloading file:', error);
            throw error;
        }
    },

    // Uploader un fichier (Backup)
    uploadFile: async (content, accessToken, existingFileId = null) => {
        const metadata = {
            name: 'padel-coach-backup.json',
            mimeType: 'application/json',
        };

        const fileContent = JSON.stringify(content);
        const file = new Blob([fileContent], { type: 'application/json' });

        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', file);

        try {
            let url = UPLOAD_URL;
            let method = 'POST';

            // Si on veut mettre à jour un fichier existant
            if (existingFileId) {
                // Pour l'update simple, l'API est différente, mais pour simplifier ici on peut supprimer et recréer
                // ou utiliser l'endpoint PATCH upload.
                // Pour l'instant, faisons simple : suppress old, create new ou just create new (creating multiple backups with same name is allowed in Drive)
                // Mais pour éviter le spam, on peut essayer de mettre à jour.
                // L'upload multipart update est : PATCH https://www.googleapis.com/upload/drive/v3/files/fileId?uploadType=multipart
                url = `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart`;
                method = 'PATCH';
            }

            const response = await fetch(url, {
                method: method,
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                body: form,
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to upload file: ${errorText}`);
            }

            return await response.json();
        } catch (error) {
            console.error('Error uploading file:', error);
            throw error;
        }
    }
};
