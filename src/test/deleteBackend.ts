import { AxiosError, type InternalAxiosRequestConfig } from 'axios'

import { apiClient } from '@/services/apiClient'

/**
 * Giả backend cho luồng xoá: DELETE trả theo `deleteStatus`, GET trả theo `list`.
 * Trả về mảng request đã nhận. Test tự khôi phục adapter sau mỗi lần chạy.
 */
export function fakeDeleteBackend(
  list: (config: InternalAxiosRequestConfig) => unknown,
  deleteStatus: (config: InternalAxiosRequestConfig) => number | Promise<number> = () => 200,
): InternalAxiosRequestConfig[] {
  const requests: InternalAxiosRequestConfig[] = []

  apiClient.defaults.adapter = async (config) => {
    requests.push(config)
    const status = config.method === 'delete' ? await deleteStatus(config) : 200
    const response = {
      data: {
        statusCode: status,
        success: status === 200,
        data: config.method === 'delete' ? null : list(config),
        message: 'message',
        timestamp: '',
      },
      status,
      statusText: '',
      headers: {},
      config,
    }
    if (status !== 200) throw new AxiosError('failed', undefined, config, null, response)
    return response
  }

  return requests
}
