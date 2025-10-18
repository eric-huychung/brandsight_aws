#!/usr/bin/env python3
"""
Deploy Lambda functions to AWS for BrandSight.
Deploys built Lambda packages to AWS Lambda.
"""

import os
import sys
import argparse
import subprocess
from pathlib import Path
from typing import List, Dict, Optional


class LambdaDeployer:
    """Deploys Lambda functions to AWS."""
    
    def __init__(self, project_root: Path):
        self.project_root = project_root
        self.build_dir = project_root / "build"
        self.region = os.getenv("AWS_DEFAULT_REGION", "us-east-1")
        
    def get_built_packages(self) -> List[Path]:
        """Get all built Lambda packages."""
        if not self.build_dir.exists():
            return []
        return list(self.build_dir.glob("*.zip"))
    
    def deploy_function(self, package_path: Path, function_name: str = None, 
                       runtime: str = "python3.11", memory: int = 512, 
                       timeout: int = 30) -> bool:
        """Deploy a single Lambda function."""
        if not function_name:
            function_name = package_path.stem
        
        # Add environment prefix if not present
        if not function_name.startswith("brandsight-"):
            function_name = f"brandsight-{function_name}-dev"
        
        print(f"🚀 Deploying {package_path.name} as {function_name}...")
        
        try:
            # Update function code
            cmd = [
                "aws", "lambda", "update-function-code",
                "--function-name", function_name,
                "--zip-file", f"fileb://{package_path}",
                "--region", self.region
            ]
            
            print(f"  📦 Updating function code...")
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            
            # Update function configuration
            cmd = [
                "aws", "lambda", "update-function-configuration",
                "--function-name", function_name,
                "--runtime", runtime,
                "--memory-size", str(memory),
                "--timeout", str(timeout),
                "--region", self.region
            ]
            
            print(f"  ⚙️  Updating function configuration...")
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            
            print(f"  ✅ Successfully deployed {function_name}")
            return True
            
        except subprocess.CalledProcessError as e:
            print(f"  ❌ Failed to deploy {function_name}")
            print(f"  Error: {e.stderr}")
            return False
    
    def deploy_all_functions(self, runtime: str = "python3.11", 
                           memory: int = 512, timeout: int = 30) -> Dict[str, bool]:
        """Deploy all built Lambda packages."""
        print(f"🌍 Deploying all Lambda functions...")
        
        packages = self.get_built_packages()
        if not packages:
            print("❌ No built packages found! Run build_lambda.py first.")
            return {}
        
        results = {}
        for package in packages:
            success = self.deploy_function(package, runtime=runtime, 
                                        memory=memory, timeout=timeout)
            results[package.stem] = success
        
        return results
    
    def list_functions(self):
        """List currently deployed Lambda functions."""
        print("📊 Currently deployed Lambda functions:")
        
        try:
            cmd = [
                "aws", "lambda", "list-functions",
                "--region", self.region,
                "--query", "Functions[?contains(FunctionName, `brandsight`)].{Name:FunctionName,Runtime:Runtime,MemorySize:MemorySize,Timeout:Timeout,LastModified:LastModified}",
                "--output", "table"
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            print(result.stdout)
            
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to list functions: {e}")
    
    def get_function_info(self, function_name: str):
        """Get detailed information about a specific function."""
        print(f"🔍 Getting info for {function_name}...")
        
        try:
            cmd = [
                "aws", "lambda", "get-function",
                "--function-name", function_name,
                "--region", self.region
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            print(result.stdout)
            
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to get function info: {e}")


def main():
    parser = argparse.ArgumentParser(description="Deploy Lambda functions to AWS")
    parser.add_argument("--function", "-f", help="Specific function to deploy")
    parser.add_argument("--all", action="store_true", help="Deploy all functions")
    parser.add_argument("--runtime", default="python3.11", help="Python runtime")
    parser.add_argument("--memory", type=int, default=512, help="Memory size in MB")
    parser.add_argument("--timeout", type=int, default=30, help="Timeout in seconds")
    parser.add_argument("--list", action="store_true", help="List deployed functions")
    parser.add_argument("--info", help="Get info for specific function")
    
    args = parser.parse_args()
    
    project_root = Path(__file__).parent.parent
    deployer = LambdaDeployer(project_root)
    
    try:
        if args.list:
            deployer.list_functions()
            return
        
        if args.info:
            deployer.get_function_info(args.info)
            return
        
        if args.function:
            # Deploy specific function
            package_path = deployer.build_dir / f"{args.function}.zip"
            if package_path.exists():
                deployer.deploy_function(package_path, args.function, 
                                      args.runtime, args.memory, args.timeout)
            else:
                print(f"❌ Package not found: {package_path}")
                print("💡 Run build_lambda.py first to build the package.")
                sys.exit(1)
        elif args.all:
            # Deploy all functions
            results = deployer.deploy_all_functions(args.runtime, args.memory, args.timeout)
            
            # Summary
            print(f"\n📋 Deployment Summary:")
            successful = sum(1 for success in results.values() if success)
            total = len(results)
            print(f"  ✅ Successful: {successful}/{total}")
            
            if successful < total:
                failed = [name for name, success in results.items() if not success]
                print(f"  ❌ Failed: {', '.join(failed)}")
                sys.exit(1)
        else:
            # Default: deploy all functions
            results = deployer.deploy_all_functions(args.runtime, args.memory, args.timeout)
            
            # Summary
            print(f"\n📋 Deployment Summary:")
            successful = sum(1 for success in results.values() if success)
            total = len(results)
            print(f"  ✅ Successful: {successful}/{total}")
            
            if successful < total:
                failed = [name for name, success in results.items() if not success]
                print(f"  ❌ Failed: {', '.join(failed)}")
                sys.exit(1)
        
        print(f"\n🎉 Lambda deployment complete!")
        
    except Exception as e:
        print(f"❌ Deployment failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
