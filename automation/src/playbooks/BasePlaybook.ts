import { chromium, Browser, BrowserContext, Page } from 'playwright';

export interface TelemetryLogger {
  info: (msg: string) => void;
  success: (msg: string) => void;
  warn: (msg: string) => void;
  error: (msg: string) => void;
}

export abstract class BasePlaybook {
  protected browser: Browser | null = null;
  protected context: BrowserContext | null = null;
  protected page: Page | null = null;
  protected logger: TelemetryLogger;

  constructor(logger: TelemetryLogger) {
    this.logger = logger;
  }

  /**
   * Initializes playbooks, configuring custom stealth headers, canvas and WebGL hooks.
   */
  async initialize(cookiesJson?: string): Promise<Page> {
    this.logger.info('Initializing sandbox browser environment...');
    
    this.browser = await chromium.launch({
      headless: true,
      args: [
        '--disable-blink-features=AutomationControlled',
        '--use-fake-ui-for-media-stream',
        '--window-size=1280,800'
      ]
    });

    this.context = await this.browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1
    });

    // Injects standard stealth hooks in playwright context
    await this.context.addInitScript(() => {
      // Overrides navigator.webdriver
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });

      // Overrides webgl vendor specifications
      const getParameter = WebGLRenderingContext.prototype.getParameter;
      WebGLRenderingContext.prototype.getParameter = function(parameter) {
        if (parameter === 37445) { // UNMASKED_VENDOR_WEBGL
          return 'Intel Inc.';
        }
        if (parameter === 37446) { // UNMASKED_RENDERER_WEBGL
          return 'Intel(R) Iris(TM) Plus Graphics 640';
        }
        return getParameter.call(this, parameter);
      };

      // Mock permissions
      const originalQuery = navigator.permissions.query;
      // @ts-ignore
      navigator.permissions.query = (parameters) =>
        parameters.name === 'notifications'
          ? Promise.resolve({ state: Notification.permission })
          : originalQuery(parameters);
    });

    if (cookiesJson) {
      try {
        this.logger.info('Injecting secure session cookies vault payload...');
        const cookies = JSON.parse(cookiesJson);
        await this.context.addCookies(cookies);
        this.logger.success('Vault session cookies successfully loaded in Browser Context.');
      } catch (err) {
        this.logger.warn('Failed parsing vault cookies. Running clean session...');
      }
    }

    this.page = await this.context.newPage();
    return this.page;
  }

  /**
   * Helper that waits for selector and types input with dynamic mechanical delay simulation.
   */
  protected async fillInput(selector: string, value: string, nameForLog: string): Promise<void> {
    if (!this.page) throw new Error('Browser page not initialized.');
    
    this.logger.info(`Identifying field: "${nameForLog}"...`);
    await this.page.waitForSelector(selector, { state: 'visible', timeout: 5000 });
    
    // Smooth mechanical typing delay
    await this.page.focus(selector);
    for (const char of value) {
      await this.page.type(selector, char, { delay: Math.floor(Math.random() * 80) + 30 });
    }
  }

  /**
   * Snaps a progress verification layout for reporting and debugging.
   */
  protected async captureStatus(path: string): Promise<string> {
    if (!this.page) return '';
    try {
      await this.page.screenshot({ path, fullPage: false });
      this.logger.info(`Telemetry capture recorded: ${path}`);
      return path;
    } catch (e) {
      this.logger.warn('Failed to capture progress screenshot.');
      return '';
    }
  }

  /**
   * Standard teardown execution
   */
  async terminate(): Promise<void> {
    this.logger.info('Closing sandbox threads. Execution context parked.');
    if (this.page) await this.page.close();
    if (this.context) await this.context.close();
    if (this.browser) await this.browser.close();
  }

  /**
   * Core playbook execute loop - must be implemented by concrete classes (e.g. Lever, Greenhouse)
   */
  abstract execute(jobUrl: string, applicationPayload: any): Promise<{ success: boolean; screenshot?: string; error?: string }>;
}
