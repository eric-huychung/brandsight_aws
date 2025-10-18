#!/usr/bin/env python3
"""
Deploy API Gateway for BrandSight.
Deploys the API Gateway CloudFormation template.
"""
import os
import sys
import argparse
import subprocess
from pathlib import Path
from typing import Dict, Optional

class ApiDeployer:
    """Deploys API Gateway."""
    
    def __init__(self, project_root: Path):
        self.project_root = project_root
        self.api_dir = project_root / "api"
        self.region = os.getenv("AWS_DEFAULT_REGION", "us-east-1")
        
    def get_api_templates(self) -> list[Path]:
        """Get all API template files."""
        return list(self.api_dir.glob("*.yaml"))
    
    def deploy_api(self, template_path: Path, environment: str, 
                   stack_name: str = None, api_name: str = None) -> bool:
        """Deploy API Gateway template."""
        if not stack_name:
            stack_name = f"brandsight-api-{environment}"
        
        if not api_name:
            api_name = f"brandsight-api-{environment}"
            
        print(f"🚀 Deploying API Gateway from {template_path.name}...")
        print(f"  📋 Stack: {stack_name}")
        print(f"  🌐 API Name: {api_name}")
        
        try:
            cmd = [
                "aws", "cloudformation", "deploy",
                "--template-file", str(template_path),
                "--stack-name", stack_name,
                "--parameter-overrides", 
                f"Environment={environment}",
                f"ApiName={api_name}",
                "--capabilities", "CAPABILITY_IAM",
                "--region", self.region
            ]
            
            print(f"  📋 Command: {' '.join(cmd)}")
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            print(f"  ✅ Successfully deployed {stack_name}")
            return True
            
        except subprocess.CalledProcessError as e:
            print(f"  ❌ Failed to deploy {stack_name}")
            print(f"  Error: {e.stderr}")
            return False
    
    def validate_template(self, template_path: Path) -> bool:
        """Validate a CloudFormation template."""
        print(f"🔍 Validating {template_path.name}...")
        try:
            cmd = [
                "aws", "cloudformation", "validate-template",
                "--template-body", f"file://{template_path}",
                "--region", self.region
            ]
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            print(f"  ✅ Template is valid")
            return True
        except subprocess.CalledProcessError as e:
            print(f"  ❌ Template validation failed: {e.stderr}")
            return False
    
    def list_deployed_apis(self):
        """List currently deployed API Gateway stacks."""
        print("📊 Currently deployed API Gateway stacks:")
        try:
            cmd = [
                "aws", "cloudformation", "list-stacks",
                "--stack-status-filter", "CREATE_COMPLETE", "UPDATE_COMPLETE",
                "--region", self.region,
                "--query", "StackSummaries[?contains(StackName, `brandsight`) && contains(StackName, `api`)].{Name:StackName,Status:StackStatus,Created:CreationTime}",
                "--output", "table"
            ]
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            print(result.stdout)
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to list stacks: {e}")
    
    def get_api_info(self, stack_name: str):
        """Get detailed information about a specific API stack."""
        print(f"🔍 Getting info for {stack_name}...")
        try:
            cmd = [
                "aws", "cloudformation", "describe-stacks",
                "--stack-name", stack_name,
                "--region", self.region,
                "--query", "Stacks[0].{Name:StackName,Status:StackStatus,Outputs:Outputs}",
                "--output", "json"
            ]
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            print(result.stdout)
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to get stack info: {e}")
    
    def list_api_gateways(self):
        """List all API Gateways in the region."""
        print("🌐 API Gateways in region:")
        try:
            cmd = [
                "aws", "apigateway", "get-rest-apis",
                "--region", self.region,
                "--query", "items[?contains(name, `brandsight`)].{Name:name,Id:id,Description:description,Created:createdDate}",
                "--output", "table"
            ]
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            print(result.stdout)
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to list API Gateways: {e}")

def main():
    parser = argparse.ArgumentParser(description="Deploy API Gateway")
    parser.add_argument("--environment", "-e", required=True,
                        choices=["dev", "staging", "prod"],
                        help="Deployment environment")
    parser.add_argument("--template", "-t", help="Specific template to deploy")
    parser.add_argument("--api-name", help="Custom API name")
    parser.add_argument("--stack-name", help="Custom stack name")
    parser.add_argument("--validate", action="store_true", help="Validate templates only")
    parser.add_argument("--list", action="store_true", help="List deployed stacks")
    parser.add_argument("--list-apis", action="store_true", help="List API Gateways")
    parser.add_argument("--info", help="Get info for specific stack")
    
    args = parser.parse_args()
    project_root = Path(__file__).parent.parent
    deployer = ApiDeployer(project_root)
    
    try:
        if args.list:
            deployer.list_deployed_apis()
            return
            
        if args.list_apis:
            deployer.list_api_gateways()
            return
            
        if args.info:
            deployer.get_api_info(args.info)
            return
            
        if args.validate:
            if args.template:
                template_path = deployer.api_dir / f"{args.template}.yaml"
                if template_path.exists():
                    deployer.validate_template(template_path)
                else:
                    print(f"❌ Template not found: {template_path}")
            else:
                templates = deployer.get_api_templates()
                for template in templates:
                    deployer.validate_template(template)
            return
            
        if args.template:
            template_path = deployer.api_dir / f"{args.template}.yaml"
            if template_path.exists():
                deployer.deploy_api(template_path, args.environment, 
                                  args.stack_name, args.api_name)
            else:
                print(f"❌ Template not found: {template_path}")
                sys.exit(1)
        else:
            # Deploy default API Gateway template
            template_path = deployer.api_dir / "api-gateway.yaml"
            if template_path.exists():
                deployer.deploy_api(template_path, args.environment, 
                                  args.stack_name, args.api_name)
            else:
                print(f"❌ Default template not found: {template_path}")
                sys.exit(1)
                
        print(f"\n🎉 API Gateway deployment complete!")
        
    except Exception as e:
        print(f"❌ Deployment failed: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
