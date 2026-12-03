from fastapi import FastAPI, UploadFile, File, BackgroundTasks
from typing import List
import uuid
import os
from pipeline import VideogrammetryPipeline

app = FastAPI()

@app.post("/reconstruct")
async def reconstruct(files: List[UploadFile] = File(...), background_tasks: BackgroundTasks):
    job_id = str(uuid.uuid4())
    upload_dir = f"uploads/{job_id}"
    os.makedirs(upload_dir, exist_ok=True)
    
    # Save all uploaded images to a specific folder
    for file in files:
        file_path = os.path.join(upload_dir, file.filename)
        with open(file_path, "wb") as f:
            f.write(await file.read())
    
    # Run the photogrammetry pipeline on the folder
    background_tasks.add_task(run_reconstruction, job_id, upload_dir)
    return {"jobId": job_id, "status": "processing"}

def run_reconstruction(job_id, image_folder):
    # Pass the folder path instead of a single video file
    pipeline = PhotogrammetryPipeline(f"projects/{job_id}", image_folder)
    pipeline.run_full_colmap()