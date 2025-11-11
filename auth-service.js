/**
 * Authentication Service - Handle user registration and login
 */

class AuthService {
    constructor(auth) {
        this.auth = auth;
    }

    /**
     * Register a new user with email and password
     */
    async registerUser(email, password, displayName) {
        try {
            const userCredential = await this.auth.createUserWithEmailAndPassword(email, password);
            await userCredential.user.updateProfile({
                displayName: displayName
            });
            return {
                success: true,
                userId: userCredential.user.uid,
                user: userCredential.user
            };
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Login user with email and password
     */
    async loginUser(email, password) {
        try {
            const userCredential = await this.auth.signInWithEmailAndPassword(email, password);
            return {
                success: true,
                userId: userCredential.user.uid,
                user: userCredential.user
            };
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Logout current user
     */
    async logoutUser() {
        try {
            await this.auth.signOut();
            return { success: true };
        } catch (error) {
            console.error('Logout error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Check if user is logged in
     */
    isUserLoggedIn() {
        return this.auth.currentUser !== null;
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.auth.currentUser;
    }

    /**
     * Listen to auth state changes
     */
    onAuthStateChanged(callback) {
        return this.auth.onAuthStateChanged(callback);
    }

    /**
     * Send password reset email
     */
    async sendPasswordResetEmail(email) {
        try {
            await this.auth.sendPasswordResetEmail(email);
            return { success: true };
        } catch (error) {
            console.error('Password reset error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Update user email
     */
    async updateUserEmail(newEmail) {
        try {
            const user = this.auth.currentUser;
            await user.updateEmail(newEmail);
            return { success: true };
        } catch (error) {
            console.error('Email update error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Update user password
     */
    async updateUserPassword(newPassword) {
        try {
            const user = this.auth.currentUser;
            await user.updatePassword(newPassword);
            return { success: true };
        } catch (error) {
            console.error('Password update error:', error);
            return { success: false, error: error.message };
        }
    }
}

window.AuthService = AuthService;
