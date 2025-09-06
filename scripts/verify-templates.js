// Simple verification script for template system
import { sampleTemplates, getDefaultTemplate } from '../lib/seed-templates.ts';

console.log('🔍 Verifying Template System...\n');

// Check if sample templates are defined
console.log('✅ Sample Templates:');
sampleTemplates.forEach((template, index) => {
  console.log(`   ${index + 1}. ${template.name} (${template.id})`);
  console.log(`      Layout: ${template.designConfig.layout}`);
  console.log(`      Colors: ${template.designConfig.backgroundColor} / ${template.designConfig.textColor}`);
  console.log(`      Font: ${template.designConfig.fontFamily}\n`);
});

// Check default template
const defaultTemplate = getDefaultTemplate();
console.log('✅ Default Template:');
console.log(`   Name: ${defaultTemplate.name}`);
console.log(`   ID: ${defaultTemplate.id}\n`);

// Verify template structure
console.log('✅ Template Structure Validation:');
const requiredFields = ['id', 'name', 'previewUrl', 'designConfig'];
const requiredDesignFields = ['backgroundColor', 'textColor', 'fontFamily', 'layout'];

let allValid = true;

sampleTemplates.forEach(template => {
  const missingFields = requiredFields.filter(field => !template[field]);
  const missingDesignFields = requiredDesignFields.filter(field => !template.designConfig[field]);
  
  if (missingFields.length > 0 || missingDesignFields.length > 0) {
    console.log(`   ❌ ${template.name}: Missing fields - ${[...missingFields, ...missingDesignFields].join(', ')}`);
    allValid = false;
  } else {
    console.log(`   ✅ ${template.name}: All required fields present`);
  }
});

if (allValid) {
  console.log('\n🎉 Template system verification completed successfully!');
} else {
  console.log('\n❌ Template system has validation errors!');
  process.exit(1);
}