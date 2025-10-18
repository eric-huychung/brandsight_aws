#!/usr/bin/env python3
"""
Modern Lambda function build script for BrandSight.
Builds Lambda deployment packages with proper dependency management.
"""

import os
import sys
import zipfile
import shutil
import argparse
from pathlib import Path
from typing import List, Dict, Optional


class LambdaBuilder:
    """Builds Lambda deployment packages."""
    
    def __init__(self, project_root: Path):
        self.project_root = project_root
        self.lambda_dir = project_root / "lambda" / "functions"
        self.shared_dir = project_root / "lambda" / "shared"
        self.build_dir = project_root / "build"
        self.requirements_file = project_root / "requirements.txt"
        
    def clean_build_dir(self):
        """Clean the build directory."""
        if self.build_dir.exists():
            shutil.rmtree(self.build_dir)
        self.build_dir.mkdir(exist_ok=True)
        print(f"🧹 Cleaned build directory: {self.build_dir}")
    
    def get_function_dependencies(self, function_name: str) -> List[str]:
        """Get dependencies for a specific function."""
        # Core dependencies that all functions need
        core_deps = [
            "lambda_config.py",
            "simple_auth.py", 
            "simple_error_handler.py"
        ]
        
        # Function-specific dependencies
        function_deps = {
            "brand_analyzer": ["lambda_infrastructure.py", "optimized_prompts.py"],
            "admin_user_management": ["clerk_auth_middleware.py", "brand_assignments_service.py"],
            "mentions_tracker": ["lambda_infrastructure.py", "lambda_models.py"],
            "website_analyzer": ["lambda_infrastructure.py", "lambda_models.py"],
            "pdf_report": ["lambda_infrastructure.py", "report_storage.py"],
            "admin_analytics": ["lambda_infrastructure.py", "lambda_models.py"],
            "client_analytics": ["lambda_infrastructure.py", "lambda_models.py"],
            "access_request_handler": ["clerk_auth_middleware.py"]
        }
        
        return core_deps + function_deps.get(function_name, [])
    
    def _find_dependency_file(self, dep_name: str) -> Optional[Path]:
        """Find a dependency file in the shared folders."""
        # Search in shared folders
        shared_folders = ["auth", "models", "services", "utils"]
        for folder in shared_folders:
            dep_file = self.shared_dir / folder / dep_name
            if dep_file.exists():
                return dep_file
        
        # Also check lambda_deployment for any remaining files
        old_dep_file = self.project_root / "lambda_deployment" / dep_name
        if old_dep_file.exists():
            return old_dep_file
        
        return None
    
    def build_function(self, function_name: str, include_deps: bool = True) -> Path:
        """Build a Lambda function package."""
        print(f"🔨 Building {function_name}...")
        
        # Create function build directory
        function_build_dir = self.build_dir / function_name
        function_build_dir.mkdir(exist_ok=True)
        
        # Copy main function file
        main_file = self.lambda_dir / f"{function_name}.py"
        if not main_file.exists():
            raise FileNotFoundError(f"Function file not found: {main_file}")
        
        shutil.copy2(main_file, function_build_dir / f"{function_name}.py")
        
        # Copy dependencies
        if include_deps:
            deps = self.get_function_dependencies(function_name)
            for dep in deps:
                # Try to find dependency in shared folders
                dep_file = self._find_dependency_file(dep)
                if dep_file:
                    shutil.copy2(dep_file, function_build_dir / dep)
                    print(f"  📦 Added dependency: {dep}")
                else:
                    print(f"  ⚠️  Warning: Dependency not found: {dep}")
        
        # Create zip package
        zip_path = self.build_dir / f"{function_name}.zip"
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for file_path in function_build_dir.rglob('*'):
                if file_path.is_file():
                    arcname = file_path.relative_to(function_build_dir)
                    zipf.write(file_path, arcname)
        
        # Clean function build directory
        shutil.rmtree(function_build_dir)
        
        zip_size = zip_path.stat().st_size / 1024  # KB
        print(f"  ✅ Built: {zip_path.name} ({zip_size:.1f} KB)")
        
        return zip_path
    
    def build_all_functions(self) -> List[Path]:
        """Build all Lambda functions."""
        print("🚀 Building all Lambda functions...")
        
        # Get all Python files in lambda_deployment (excluding __init__.py)
        function_files = [
            f.stem for f in self.lambda_dir.glob("*.py") 
            if f.name != "__init__.py" and not f.name.startswith("lambda_")
        ]
        
        built_packages = []
        for function_name in function_files:
            try:
                package_path = self.build_function(function_name)
                built_packages.append(package_path)
            except Exception as e:
                print(f"  ❌ Failed to build {function_name}: {e}")
        
        print(f"✅ Built {len(built_packages)} functions")
        return built_packages


def main():
    parser = argparse.ArgumentParser(description="Build Lambda function packages")
    parser.add_argument("--function", help="Specific function to build")
    parser.add_argument("--all", action="store_true", help="Build all functions")
    parser.add_argument("--no-deps", action="store_true", help="Skip dependencies")
    
    args = parser.parse_args()
    
    project_root = Path(__file__).parent.parent
    builder = LambdaBuilder(project_root)
    
    try:
        if args.function:
            # Build specific function
            builder.clean_build_dir()
            builder.build_function(args.function, not args.no_deps)
        elif args.all:
            # Build all functions
            builder.clean_build_dir()
            builder.build_all_functions()
        else:
            # Default: build all functions
            builder.clean_build_dir()
            builder.build_all_functions()
            
        print(f"\n🎉 Build complete! Packages available in: {builder.build_dir}")
        
    except Exception as e:
        print(f"❌ Build failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
