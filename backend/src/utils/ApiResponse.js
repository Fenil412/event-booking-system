export default class ApiResponse {
  /**
   * @param {number} statusCode
   * @param {string} message
   * @param {any} [data=null]
   */
  constructor(statusCode, message, data = null) {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
  }

  toJSON() {
    return {
      success: this.success,
      message: this.message,
      data: this.data,
    };
  }
}
