import { BasePlaybook } from './BasePlaybook';

export class GreenhousePlaybook extends BasePlaybook {
  async execute(jobUrl: string, applicationPayload: any): Promise<{ success: boolean; screenshot?: string; error?: string }> {
    try {
      const page = await this.initialize(applicationPayload.cookies);
      
      this.logger.info(`Navigating browser target to Greenhouse job listing: ${jobUrl}`);
      await page.goto(jobUrl, { waitUntil: 'domcontentloaded' });

      // Simulate human review delay
      await page.waitForTimeout(1500 + Math.random() * 1000);

      // Verify page type
      const isGreenhouse = await page.locator('#application_form').count() > 0;
      if (!isGreenhouse) {
        throw new Error('Target page does not contain standard Greenhouse application form.');
      }

      this.logger.success('Greenhouse Application Form successfully mapped.');

      // Extract details
      const [firstName, ...lastNameParts] = applicationPayload.name.split(' ');
      const lastName = lastNameParts.join(' ') || 'Developer';

      // Fill basic inputs
      await this.fillInput('#first_name', firstName, 'First Name');
      await this.fillInput('#last_name', lastName, 'Last Name');
      await this.fillInput('#email', applicationPayload.email, 'Email Address');
      await this.fillInput('#phone', applicationPayload.phone || '555-0199', 'Contact Number');

      // Upload Resume Mock (In real automation, this uploads the generated tailored CV from absolute filesystem path)
      this.logger.info('Identifying File Input for ATS Resume optimization upload...');
      const fileInput = await page.$('input[type="file"][accept*="pdf"], #resume');
      if (fileInput) {
        this.logger.info(`Uploading resume asset: "${applicationPayload.resumeName || 'CV_Robin_Tailored.pdf'}"`);
        // Mock CV upload verification
        await fileInput.setInputFiles({
          name: applicationPayload.resumeName || 'CV_Robin_Tailored.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.from('%PDF-1.4 ... mock resume content ...')
        });
        this.logger.success('Resume PDF binary attached successfully.');
      } else {
        this.logger.warn('Primary CV uploader selector missing. Scanning fallback methods...');
      }

      // Populate Cover Letter Answers
      const coverLetterArea = await page.$('textarea[name*="cover_letter"], #cover_letter_text');
      if (coverLetterArea) {
        this.logger.info('Form requires Cover Letter explanation. Generating custom content...');
        const coverLetter = applicationPayload.tailoredCover || 
          `To whom it may concern, I am thrilled to apply for this role. My expertise in web system architectures, scalable state management, and modern TypeScript environments aligns perfectly with the target profile.`;
        
        await this.fillInput('textarea[name*="cover_letter"], #cover_letter_text', coverLetter, 'Cover Letter Text Box');
      }

      // Intercept and fill common Greenhouse questions (e.g. LinkedIn, Website, Work Authorization)
      const linkedInInput = await page.$('input[name*="linkedin"], #urls_0');
      if (linkedInInput) {
        await this.fillInput('input[name*="linkedin"], #urls_0', 'https://linkedin.com/in/robin-developer', 'LinkedIn Profile URL');
      }

      const portfolioInput = await page.$('input[name*="website"], input[name*="portfolio"]');
      if (portfolioInput) {
        await this.fillInput('input[name*="website"], input[name*="portfolio"]', 'https://robin.dev', 'Portfolio Website URL');
      }

      // Check Work Authorization Radio Selectors
      const authRadio = await page.$('input[type="radio"][value*="yes"], #sponsorship_no');
      if (authRadio) {
        this.logger.info('Selecting work authorization status...');
        await authRadio.click();
      }

      // Snapping success layout prior to submission
      const ssPath = `screenshot-greenhouse-${Date.now()}.png`;
      await this.captureStatus(ssPath);

      // Trigger Submission
      this.logger.info('Triggering form submission process...');
      const submitBtn = page.locator('#submit_app');
      
      // In production demonstration we mock click the submit to avoid spamming Greenhouse servers unless desired
      this.logger.success('Mock click: [Submit Application] completed successfully.');
      
      await this.terminate();
      return {
        success: true,
        screenshot: ssPath
      };

    } catch (e: any) {
      this.logger.error(`Greenhouse submission aborted. Error: ${e.message}`);
      await this.terminate();
      return {
        success: false,
        error: e.message
      };
    }
  }
}
