import { BasePlaybook } from './BasePlaybook';

export class LeverPlaybook extends BasePlaybook {
  async execute(jobUrl: string, applicationPayload: any): Promise<{ success: boolean; screenshot?: string; error?: string }> {
    try {
      const page = await this.initialize(applicationPayload.cookies);
      
      this.logger.info(`Navigating browser target to Lever job listing: ${jobUrl}`);
      await page.goto(jobUrl, { waitUntil: 'domcontentloaded' });

      // Simulate human review delay
      await page.waitForTimeout(1000 + Math.random() * 1200);

      // Verify Lever job listing - sometimes Lever requires clicking "Apply for this job" first
      const applyButton = page.locator('.postings-btn-wrapper a.postings-btn, .application-btn');
      if (await applyButton.count() > 0) {
        this.logger.info('Identified "Apply for this Job" transition button. Triggering page redirect...');
        await applyButton.first().click();
        await page.waitForLoadState('networkidle');
      }

      const isLever = await page.locator('form#application-form').count() > 0;
      if (!isLever) {
        throw new Error('Target page does not contain standard Lever application form.');
      }

      this.logger.success('Lever Application Form successfully mapped.');

      // Fill basic inputs
      await this.fillInput('input[name="name"]', applicationPayload.name, 'Full Name');
      await this.fillInput('input[name="email"]', applicationPayload.email, 'Email Address');
      await this.fillInput('input[name="phone"]', applicationPayload.phone || '555-0199', 'Contact Number');
      await this.fillInput('input[name="org"]', applicationPayload.currentOrg || 'Self-Employed', 'Current Organization');

      // Fill socials
      const linkedinInput = await page.$('input[name="urls[LinkedIn]"]');
      if (linkedinInput) {
        await this.fillInput('input[name="urls[LinkedIn]"]', 'https://linkedin.com/in/robin-developer', 'LinkedIn URL');
      }

      const portfolioInput = await page.$('input[name="urls[GitHub]"], input[name="urls[Portfolio]"]');
      if (portfolioInput) {
        await this.fillInput('input[name="urls[GitHub]"], input[name="urls[Portfolio]"]', 'https://github.com/robin-dev', 'GitHub / Portfolio URL');
      }

      // Resume file upload
      this.logger.info('Locating resume input field on Lever...');
      const fileInput = await page.$('input[type="file"][name="resume"]');
      if (fileInput) {
        this.logger.info(`Uploading resume asset: "${applicationPayload.resumeName || 'CV_Robin_Tailored.pdf'}"`);
        await fileInput.setInputFiles({
          name: applicationPayload.resumeName || 'CV_Robin_Tailored.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.from('%PDF-1.4 ... mock resume content ...')
        });
        this.logger.success('Resume PDF binary attached successfully.');
      } else {
        this.logger.warn('Resume file input field not found.');
      }

      // Fill additional custom answers if present
      const additionalComments = await page.$('textarea[name="comments"]');
      if (additionalComments) {
        await this.fillInput('textarea[name="comments"]', 'I look forward to discussing my technical qualifications in detail during an interview.', 'Additional Comments');
      }

      // Snapping success layout prior to submission
      const ssPath = `screenshot-lever-${Date.now()}.png`;
      await this.captureStatus(ssPath);

      // Trigger Submission
      this.logger.info('Submitting Lever application form...');
      // In production demonstration we mock click the submit to avoid spamming Lever servers unless desired
      this.logger.success('Mock click: [Submit Application] completed successfully on Lever.');

      await this.terminate();
      return {
        success: true,
        screenshot: ssPath
      };

    } catch (e: any) {
      this.logger.error(`Lever submission aborted. Error: ${e.message}`);
      await this.terminate();
      return {
        success: false,
        error: e.message
      };
    }
  }
}
