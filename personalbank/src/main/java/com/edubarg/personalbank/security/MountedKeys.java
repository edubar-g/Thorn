package com.edubarg.personalbank.security;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;

public final class MountedKeys {
    private static final Path MOUNT = Path.of("/run/secrets/thorn/keys");

    private MountedKeys() {}

    public enum Key {
        ENABLE_BANKING("enable-banking.pem"),
        JWT_PRIVATE("personalbank-auth-private.pem"),
        JWT_PUBLIC("personalbank-auth-public.pem");

        private final String fileName;

        Key(String fileName) {
            this.fileName = fileName;
        }
    }

    public static Resource require(Key key) throws IOException {
        return requireAt(MOUNT, key);
    }

    static Resource requireAt(Path mount, Key key) throws IOException {
        Path expected = mount.resolve(key.fileName);
        try {
            if (!mount.toRealPath().equals(mount)) {
                throw new IOException("Secret mount must not be a symbolic link");
            }
            // Kubernetes Secret volumes use symlinks to an in-volume revision directory.
            Path file = expected.toRealPath();
            if (!file.startsWith(mount) || !Files.isRegularFile(file) || !Files.isReadable(file)) {
                throw new IOException("Expected a readable regular file inside the Secret mount");
            }
            return new FileSystemResource(file);
        } catch (IOException e) {
            throw new IOException("Required mounted key is unavailable: " + expected);
        }
    }
}
