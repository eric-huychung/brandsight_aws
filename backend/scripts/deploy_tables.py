#!/usr/bin/env python3
"""
Deploy DynamoDB table templates for BrandSight.
Deploys the individual table CloudFormation templates.
"""

import os
import sys
import argparse
import subprocess
from pathlib import Path
from typing import List, Dict


class TableDeployer:
    """Deploys DynamoDB table templates."""
    
    def __init__(self, project_root: Path):
        self.project_root = project_root
        self.tables_dir = project_root / "storage"
        self.region = os.getenv("AWS_DEFAULT_REGION", "us-east-1")
        
    def get_table_templates(self) -> List[Path]:
        """Get all table template files."""
        return list(self.tables_dir.glob("*.yaml"))
    
    def deploy_table(self, template_path: Path, environment: str, stack_name: str = None) -> bool:
        """Deploy a single table template."""
        if not stack_name:
            table_name = template_path.stem
            stack_name = f"brandsight-{table_name}-{environment}"
        
        print(f"🚀 Deploying {template_path.name} as {stack_name}...")
        
        # Determine environment parameter value based on template
        if "reports" in template_path.name:
            env_param = environment  # reports uses dev/staging/prod
        else:
            env_param = environment  # others use development/staging/production
        
        try:
            cmd = [
                "aws", "cloudformation", "deploy",
                "--template-file", str(template_path),
                "--stack-name", stack_name,
                "--parameter-overrides", f"Environment={env_param}",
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
    
    def deploy_all_tables(self, environment: str) -> Dict[str, bool]:
        """Deploy all table templates."""
        print(f"🌍 Deploying all tables to {environment} environment...")
        
        templates = self.get_table_templates()
        if not templates:
            print("❌ No table templates found!")
            return {}
        
        results = {}
        for template in templates:
            table_name = template.stem
            success = self.deploy_table(template, environment)
            results[table_name] = success
        
        return results
    
    def list_deployed_tables(self):
        """List currently deployed CloudFormation stacks."""
        print("📊 Currently deployed table stacks:")
        
        try:
            cmd = [
                "aws", "cloudformation", "list-stacks",
                "--stack-status-filter", "CREATE_COMPLETE", "UPDATE_COMPLETE",
                "--region", self.region,
                "--query", "StackSummaries[?contains(StackName, `brandsight`) && contains(StackName, `table`)].{Name:StackName,Status:StackStatus,Created:CreationTime}",
                "--output", "table"
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            print(result.stdout)
            
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to list stacks: {e}")
    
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


def main():
    parser = argparse.ArgumentParser(description="Deploy DynamoDB table templates")
    parser.add_argument("--environment", "-e", 
                       choices=["dev", "development", "staging", "prod", "production"],
                       help="Deployment environment")
    parser.add_argument("--table", "-t", help="Specific table to deploy")
    parser.add_argument("--validate", action="store_true", help="Validate templates only")
    parser.add_argument("--list", action="store_true", help="List deployed stacks")
    
    args = parser.parse_args()
    
    project_root = Path(__file__).parent.parent
    deployer = TableDeployer(project_root)
    
    try:
        if args.list:
            deployer.list_deployed_tables()
            return
        
        if args.validate:
            if args.table:
                template_path = deployer.tables_dir / f"{args.table}.yaml"
                if template_path.exists():
                    deployer.validate_template(template_path)
                else:
                    print(f"❌ Table template not found: {template_path}")
            else:
                # Validate all templates
                templates = deployer.get_table_templates()
                for template in templates:
                    deployer.validate_template(template)
            return
        
        if not args.environment:
            print("❌ Environment is required for deployment operations")
            print("💡 Use --list or --validate to see deployed resources or validate templates")
            sys.exit(1)
        if args.table:
            # Deploy specific table
            template_path = deployer.tables_dir / f"{args.table}.yaml"
            if template_path.exists():
                deployer.deploy_table(template_path, args.environment)
            else:
                print(f"❌ Table template not found: {template_path}")
                sys.exit(1)
        else:
            # Deploy all tables
            results = deployer.deploy_all_tables(args.environment)
            
            # Summary
            print(f"\n📋 Deployment Summary:")
            successful = sum(1 for success in results.values() if success)
            total = len(results)
            print(f"  ✅ Successful: {successful}/{total}")
            
            if successful < total:
                failed = [name for name, success in results.items() if not success]
                print(f"  ❌ Failed: {', '.join(failed)}")
                sys.exit(1)
        
        print(f"\n🎉 Table deployment complete!")
        
    except Exception as e:
        print(f"❌ Deployment failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
