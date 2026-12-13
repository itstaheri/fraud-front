export interface AuthResponse {
  accessToken: string;
  
  username : string;
  token : TokenResponse;
  refreshToken: string;
}
export interface TokenResponse {
   accessToken: string;
  

  refreshToken: string;
} 