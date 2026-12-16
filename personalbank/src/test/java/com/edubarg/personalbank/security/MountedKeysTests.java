package com.edubarg.personalbank.security;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class MountedKeysTests {
    @TempDir Path temp;

    @Test
    void acceptsKubernetesAtomicWriterLayout() throws IOException {
        Path mount = Files.createDirectory(temp.resolve("keys"));
        Path revision = Files.createDirectory(mount.resolve("..revision"));
        byte[] content = {1, 2, 3};
        Files.write(revision.resolve("enable-banking.pem"), content);
        Files.createSymbolicLink(mount.resolve("..data"), revision.getFileName());
        Files.createSymbolicLink(mount.resolve("enable-banking.pem"), Path.of("..data/enable-banking.pem"));

        assertArrayEquals(content, MountedKeys.requireAt(mount, MountedKeys.Key.ENABLE_BANKING).getContentAsByteArray());
    }

    @Test
    void cannotFallBackToAWorkspaceKeyOrFollowALinkToIt() throws IOException {
        Path workspace = Files.createDirectories(temp.resolve("project/secrets"));
        Path privateKey = Files.createFile(workspace.resolve("personalbank-auth-private.pem"));
        Path mount = Files.createDirectory(temp.resolve("keys"));

        assertThrows(IOException.class, () -> MountedKeys.requireAt(mount, MountedKeys.Key.JWT_PRIVATE));
        Files.createSymbolicLink(mount.resolve(privateKey.getFileName()), privateKey);
        assertThrows(IOException.class, () -> MountedKeys.requireAt(mount, MountedKeys.Key.JWT_PRIVATE));

        Path linkedMount = Files.createSymbolicLink(temp.resolve("linked-keys"), workspace);
        assertThrows(IOException.class, () -> MountedKeys.requireAt(linkedMount, MountedKeys.Key.JWT_PRIVATE));
    }
}
