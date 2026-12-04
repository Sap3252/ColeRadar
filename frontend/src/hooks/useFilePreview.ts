import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Vista previa de un archivo elegido, antes de subirlo: una dirección temporal (blob:) que el navegador
 * guarda en memoria hasta liberarla. Se libera la anterior al elegir otro archivo y la última al salir.
 */
export function useFilePreview(): [string | undefined, (file: File | null) => void] {
  const [previewUrl, setPreviewUrl] = useState<string>()
  const currentUrlRef = useRef<string | undefined>(undefined)

  const showFile = useCallback((file: File | null) => {
    if (currentUrlRef.current) URL.revokeObjectURL(currentUrlRef.current)
    currentUrlRef.current = file ? URL.createObjectURL(file) : undefined
    setPreviewUrl(currentUrlRef.current)
  }, [])

  useEffect(
    () => () => {
      if (currentUrlRef.current) URL.revokeObjectURL(currentUrlRef.current)
    },
    [],
  )

  return [previewUrl, showFile]
}
