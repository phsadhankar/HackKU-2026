# Inside PhotogrammetryPipeline class
def run_full_colmap(self):
    # 1. Feature Extraction on the IMAGE FOLDER
    subprocess.run(["colmap", "feature_extractor", "--image_path", self.image_folder, ...])
    # 2. Match Features
    subprocess.run(["colmap", "exhaustive_matcher", "--database_path", ...])
    # 3. Mapper
    subprocess.run(["colmap", "mapper", "--image_path", self.image_folder, ...])