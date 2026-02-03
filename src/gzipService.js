console.log('#58. JavaScript homework example file')

import fs from 'fs'
import fsp from 'fs/promises'
import path from 'path'
import { pipeline } from 'stream/promises'
import { createGzip, createGunzip } from 'zlib'

async function exists(filePath) {
    try {
        await fsp.access(filePath, fs.constants.F_OK)
        return true
    } catch {
        return false
    }
}

function addCounterToPath(filePath, counter) {
    const dir = path.dirname(filePath)
    const ext = path.extname(filePath)
    const base = path.basename(filePath, ext)
    return path.join(dir, `${base}(${counter})${ext}`)
}

async function makeUniquePath(targetPath) {
    if (!(await exists(targetPath))) return targetPath

    let counter = 1
    let candidate = addCounterToPath(targetPath, counter)
    while (await exists(candidate)) {
        counter += 1
        candidate = addCounterToPath(targetPath, counter)
    }
    return candidate
}

function normalizeFsError(error) {
    const code = error?.code

    if (code === 'ENOENT') {
        const e = new Error('File or directory not found')
        e.code = 'ENOENT'
        return e
    }

    if (code === 'EACCES' || code === 'EPERM') {
        const e = new Error('Permission denied')
        e.code = code
        return e
    }

    const e = new Error('File system error')
    e.code = code || 'FS_ERROR'
    return e
}

async function compressFile(filePath) {
    if (typeof filePath !== 'string' || !filePath.trim()) {
        const e = new Error('Invalid filePath')
        e.code = 'INVALID_INPUT'
        throw e
    }

    const sourcePath = filePath
    const defaultOut = `${sourcePath}.gz`
    const outPath = await makeUniquePath(defaultOut)

    try {
        const readStream = fs.createReadStream(sourcePath)
        const gzip = createGzip()
        const writeStream = fs.createWriteStream(outPath, { flags: 'wx' })

        await pipeline(readStream, gzip, writeStream)
        return outPath
    } catch (error) {
        if (await exists(outPath)) {
            try {
                await fsp.unlink(outPath)
            } catch { }
        }
        throw normalizeFsError(error)
    }
}

async function decompressFile(compressedFilePath, destinationFilePath) {
    if (
        typeof compressedFilePath !== 'string' ||
        !compressedFilePath.trim() ||
        typeof destinationFilePath !== 'string' ||
        !destinationFilePath.trim()
    ) {
        const e = new Error('Invalid input')
        e.code = 'INVALID_INPUT'
        throw e
    }

    const outPath = await makeUniquePath(destinationFilePath)

    try {
        const readStream = fs.createReadStream(compressedFilePath)
        const gunzip = createGunzip()
        const writeStream = fs.createWriteStream(outPath, { flags: 'wx' })

        await pipeline(readStream, gunzip, writeStream)
        return outPath
    } catch (error) {
        if (await exists(outPath)) {
            try {
                await fsp.unlink(outPath)
            } catch { }
        }
        throw normalizeFsError(error)
    }
}

export { compressFile, decompressFile }